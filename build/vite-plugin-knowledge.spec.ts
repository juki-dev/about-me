import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer as createHttpServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { build, createServer, type Rollup } from 'vite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { profile, techTags } from '../src/data/profile'
import { courses, education, volunteer } from '../src/data/trayectoria'
import { buildKnowledge, knowledgePlugin, toKnowledgeMarkdown, type Knowledge } from './vite-plugin-knowledge'

const SITE = 'https://ejemplo.dev'
const NOW = new Date('2026-12-01T10:00:00.000Z')

/** Writes a file tree under `root`, creating folders as needed. */
function writeTree(root: string, files: Record<string, string>): void {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
}

const FIXTURE = {
  'content/projects/beta/index.md': `---
title: Beta
kicker: IoT
description: Sensores en campo.
tags: [AWS, IoT]
order: 2
repoUrl: https://github.com/ejemplo/beta
liveUrl: null
image: portada.png
---

Mira la arquitectura: ![Diagrama de la arquitectura](diagrama.png "Arquitectura")

Lo conté en [un post](/blog/primer-post) y en [GitHub](https://github.com/ejemplo).

\`\`\`md
![Esto es un ejemplo](no-se-toca.png) y [enlace](/no-se-toca)
\`\`\`
`,
  'content/projects/alpha/index.md': `---
title: Alpha
order: 1
---
Cuerpo de Alpha.
`,
  'content/projects/sin-frontmatter/index.md': 'Solo cuerpo.\n',
  'content/projects/_borrador/index.md': '---\ntitle: Borrador\n---\nNo se publica.\n',
  'content/projects/sin-index/portada.png': '',
  'content/blog/primer-post/index.md': `---
title: Primer post
date: 2025-03-01
excerpt: El primero.
tags: [Vue]
---
Hola.
`,
  'content/blog/segundo-post/index.md': `---
title: Segundo post
date: "2026-01-15"
---
<img src="foto.jpg" alt="Equipo en la oficina"> y <img src="sin-alt.jpg">
`,
  'content/blog/_wip/index.md': '---\ntitle: WIP\n---\n',
}

let root: string
let knowledge: Knowledge

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'knowledge-'))
  writeTree(root, FIXTURE)
  knowledge = buildKnowledge({ contentDir: join(root, 'content'), site: `${SITE}/`, now: NOW })
})

afterAll(() => {
  rmSync(root, { recursive: true, force: true })
})

describe('buildKnowledge', () => {
  it('publica la cabecera del contrato', () => {
    expect(knowledge).toMatchObject({
      version: 1,
      generatedAt: NOW.toISOString(),
      site: SITE,
      language: 'es',
    })
    expect(Object.keys(knowledge)).toEqual([
      'version',
      'generatedAt',
      'site',
      'language',
      'profile',
      'trayectoria',
      'projects',
      'posts',
    ])
  })

  it('arma el perfil y la trayectoria desde src/data', () => {
    expect(knowledge.profile).toEqual({
      name: `${profile.firstName} ${profile.lastName}`,
      role: profile.role,
      summary: profile.summary,
      email: profile.email,
      links: { site: SITE, linkedin: profile.linkedinUrl, github: profile.githubUrl },
      techStack: techTags.map((tag) => tag.label),
    })
    expect(knowledge.trayectoria.education).toHaveLength(education.length)
    expect(knowledge.trayectoria.courses).toHaveLength(courses.length)
    expect(knowledge.trayectoria.volunteer).toHaveLength(volunteer.length)
    // Only what the contract defines: no ids or logo paths.
    expect(Object.keys(knowledge.trayectoria.courses[0] ?? {})).toEqual(['title', 'subtitle', 'tags'])
  })

  it('ignora las carpetas con _ y las que no tienen index.md', () => {
    const slugs = [...knowledge.projects, ...knowledge.posts].map((entry) => entry.slug)
    expect(slugs).not.toContain('_borrador')
    expect(slugs).not.toContain('_wip')
    expect(slugs).not.toContain('sin-index')
  })

  it('ordena los proyectos por order y los posts del más nuevo al más viejo', () => {
    expect(knowledge.projects.map((project) => project.slug)).toEqual(['sin-frontmatter', 'alpha', 'beta'])
    expect(knowledge.posts.map((post) => post.slug)).toEqual(['segundo-post', 'primer-post'])
  })

  it('mapea el frontmatter de un proyecto con URLs absolutas', () => {
    const beta = knowledge.projects.find((project) => project.slug === 'beta')
    expect(beta).toMatchObject({
      url: `${SITE}/projects/beta`,
      title: 'Beta',
      kicker: 'IoT',
      description: 'Sensores en campo.',
      tags: ['AWS', 'IoT'],
      repoUrl: 'https://github.com/ejemplo/beta',
      liveUrl: null,
    })
    expect(beta).not.toHaveProperty('image')
    expect(beta).not.toHaveProperty('order')
  })

  it('completa con valores por defecto lo que el frontmatter no trae', () => {
    expect(knowledge.projects.find((project) => project.slug === 'sin-frontmatter')).toEqual({
      slug: 'sin-frontmatter',
      url: `${SITE}/projects/sin-frontmatter`,
      title: 'sin-frontmatter',
      kicker: '',
      description: '',
      tags: [],
      repoUrl: null,
      liveUrl: null,
      body: 'Solo cuerpo.',
    })
  })

  it('normaliza las fechas de los posts a YYYY-MM-DD', () => {
    expect(knowledge.posts.map((post) => post.date)).toEqual(['2026-01-15', '2025-03-01'])
  })

  it('cambia las imágenes por su texto alternativo', () => {
    const beta = knowledge.projects.find((project) => project.slug === 'beta')
    expect(beta?.body).toContain('Mira la arquitectura: [Imagen: Diagrama de la arquitectura]')
    expect(knowledge.posts[0]?.body).toBe('[Imagen: Equipo en la oficina] y [Imagen]')
  })

  it('devuelve listas vacías cuando aún no hay colecciones', () => {
    const empty = mkdtempSync(join(tmpdir(), 'knowledge-empty-'))
    try {
      const result = buildKnowledge({ contentDir: join(empty, 'content'), site: SITE, now: NOW })
      expect(result.projects).toEqual([])
      expect(result.posts).toEqual([])
    } finally {
      rmSync(empty, { recursive: true, force: true })
    }
  })

  it.each([
    ['sin fecha', '---\ntitle: X\n---\n'],
    ['con un formato distinto', '---\ndate: 15/01/2026\n---\n'],
    ['con un día que no existe', '---\ndate: 2026-02-30\n---\n'],
  ])('falla con la ruta del archivo cuando un post está %s', (_, raw) => {
    const broken = mkdtempSync(join(tmpdir(), 'knowledge-broken-'))
    try {
      writeTree(broken, { 'content/blog/roto/index.md': raw })
      expect(() => buildKnowledge({ contentDir: join(broken, 'content'), site: SITE })).toThrow(
        /content\/blog\/roto\/index\.md: "date" debe ser una fecha real/,
      )
    } finally {
      rmSync(broken, { recursive: true, force: true })
    }
  })

  it('falla con la ruta del archivo cuando el frontmatter no es YAML válido', () => {
    const broken = mkdtempSync(join(tmpdir(), 'knowledge-broken-'))
    try {
      writeTree(broken, { 'content/projects/roto/index.md': '---\ntitle: [sin cerrar\n---\n' })
      expect(() => buildKnowledge({ contentDir: join(broken, 'content'), site: SITE })).toThrow(
        'content/projects/roto/index.md: el frontmatter no es YAML válido',
      )
    } finally {
      rmSync(broken, { recursive: true, force: true })
    }
  })

  it('rechaza un SITE_URL que no es una URL absoluta', () => {
    expect(() => buildKnowledge({ contentDir: join(root, 'content'), site: 'about.jukidev.com' })).toThrow(
      'SITE_URL no es una URL absoluta',
    )
  })
})

describe('toKnowledgeMarkdown', () => {
  it('vuelve absolutos los enlaces a páginas del sitio', () => {
    expect(toKnowledgeMarkdown('Ver [el blog](/blog/x).', SITE)).toBe(`Ver [el blog](${SITE}/blog/x).`)
  })

  it('no toca enlaces externos ni relativos al protocolo', () => {
    const markdown = '[a](https://otro.dev/x) [b](//cdn.dev/y) [c](mailto:yo@ejemplo.dev)'
    expect(toKnowledgeMarkdown(markdown, SITE)).toBe(markdown)
  })

  it('no toca el código, ni en bloques ni en línea', () => {
    const markdown = [
      'Usa `![alt](x.png)` así.',
      '',
      '~~~',
      '![alt](x.png) [y](/z)',
      '~~~',
      '',
      '![Foto](f.png)',
    ].join('\n')
    expect(toKnowledgeMarkdown(markdown, SITE)).toBe(
      ['Usa `![alt](x.png)` así.', '', '~~~', '![alt](x.png) [y](/z)', '~~~', '', '[Imagen: Foto]'].join('\n'),
    )
  })

  it('conserva el enlace que envuelve una imagen', () => {
    expect(toKnowledgeMarkdown('[![Demo](demo.gif)](https://demo.dev)', SITE)).toBe(
      '[[Imagen: Demo]](https://demo.dev)',
    )
  })
})

describe('knowledgePlugin', () => {
  it('emite knowledge.json en el build', async () => {
    writeTree(root, { 'index.html': '<!doctype html><html><body></body></html>' })
    const output = (await build({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [knowledgePlugin({ site: SITE })],
      build: { write: false },
    })) as Rollup.RollupOutput

    const asset = output.output.find((file) => file.fileName === 'knowledge.json')
    expect(asset?.type).toBe('asset')
    const emitted = JSON.parse(String((asset as Rollup.OutputAsset).source)) as Knowledge
    expect(emitted.site).toBe(SITE)
    expect(emitted.projects.map((project) => project.slug)).toEqual(['sin-frontmatter', 'alpha', 'beta'])
  })

  it('lo sirve en dev bajo la base del sitio', async () => {
    const vite = await createServer({
      root,
      base: '/about-me/',
      configFile: false,
      logLevel: 'silent',
      plugins: [knowledgePlugin({ site: SITE })],
      server: { middlewareMode: true },
    })
    const http: Server = createHttpServer(vite.middlewares)
    await new Promise<void>((resolve) => http.listen(0, '127.0.0.1', resolve))
    try {
      const { port } = http.address() as AddressInfo
      const response = await fetch(`http://127.0.0.1:${port}/about-me/knowledge.json`)
      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toBe('application/json; charset=utf-8')
      const served = (await response.json()) as Knowledge
      expect(served.posts.map((post) => post.slug)).toEqual(['segundo-post', 'primer-post'])
    } finally {
      await new Promise((resolve) => http.close(resolve))
      await vite.close()
    }
  })
})
