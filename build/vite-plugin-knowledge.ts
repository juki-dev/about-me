/**
 * Publishes /knowledge.json: everything public on the site (profile,
 * trayectoria, projects and posts) as data and raw markdown, for the chat
 * assistant in juki-chat, which reads it to answer questions about the site's
 * owner.
 *
 * Its shape is a contract: juki-chat/packages/contracts/knowledge.schema.json.
 * A breaking change bumps KNOWLEDGE_VERSION here and `version` there together.
 *
 * Content is read straight from disk instead of through src/content/*.ts:
 * those rely on import.meta.glob and render HTML, while the assistant wants
 * the markdown itself.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { load as parseYaml } from 'js-yaml'
import type { Plugin } from 'vite'
import { profile, techTags } from '../src/data/profile'
import { courses, education, volunteer, type TrayectoriaItem } from '../src/data/trayectoria'

export const KNOWLEDGE_VERSION = 1
export const KNOWLEDGE_FILE = 'knowledge.json'
/** Where the links in the file point when SITE_URL is not set. */
export const DEFAULT_SITE_URL = 'https://about.jukidev.com'
/** Language the site's content is written in; the assistant translates from it. */
const CONTENT_LANGUAGE = 'es'

export interface TrayectoriaEntry {
  title: string
  subtitle: string
  tags: string[]
}

export interface KnowledgeProject {
  slug: string
  url: string
  title: string
  kicker: string
  description: string
  tags: string[]
  repoUrl: string | null
  liveUrl: string | null
  body: string
}

export interface KnowledgePost {
  slug: string
  url: string
  title: string
  date: string
  excerpt: string
  tags: string[]
  body: string
}

export interface Knowledge {
  version: typeof KNOWLEDGE_VERSION
  generatedAt: string
  site: string
  language: string
  profile: {
    name: string
    role: string
    summary: string
    email: string
    links: Record<string, string>
    techStack: string[]
  }
  trayectoria: Record<'education' | 'courses' | 'volunteer', TrayectoriaEntry[]>
  projects: KnowledgeProject[]
  posts: KnowledgePost[]
}

export interface BuildKnowledgeOptions {
  /** Absolute path of the folder holding projects/ and blog/. */
  contentDir: string
  /** Absolute base URL of the site; a trailing slash is dropped. */
  site: string
  /** Generation time, injectable for tests. */
  now?: Date
}

/** Collects the site's public content into the knowledge document. */
export function buildKnowledge({ contentDir, site, now = new Date() }: BuildKnowledgeOptions): Knowledge {
  const siteUrl = normalizeSiteUrl(site)

  const projects = readCollection(contentDir, 'projects')
    .map(({ slug, data, body }) => ({
      order: typeof data.order === 'number' ? data.order : 0,
      entry: {
        slug,
        url: `${siteUrl}/projects/${slug}`,
        title: text(data.title, slug),
        kicker: text(data.kicker),
        description: text(data.description),
        tags: list(data.tags),
        repoUrl: optionalText(data.repoUrl),
        liveUrl: optionalText(data.liveUrl),
        body: toKnowledgeMarkdown(body, siteUrl),
      } satisfies KnowledgeProject,
    }))
    // Same order as the projects page, with the slug breaking ties so the
    // output does not depend on the file system.
    .sort((a, b) => a.order - b.order || compare(a.entry.slug, b.entry.slug))
    .map(({ entry }) => entry)

  const posts = readCollection(contentDir, 'blog')
    .map(({ slug, file, data, body }) => ({
      slug,
      url: `${siteUrl}/blog/${slug}`,
      title: text(data.title, slug),
      date: isoDate(data.date, displayPath(contentDir, file)),
      excerpt: text(data.excerpt),
      tags: list(data.tags),
      body: toKnowledgeMarkdown(body, siteUrl),
    }))
    .sort((a, b) => compare(b.date, a.date) || compare(a.slug, b.slug))

  return {
    version: KNOWLEDGE_VERSION,
    generatedAt: now.toISOString(),
    site: siteUrl,
    language: CONTENT_LANGUAGE,
    profile: {
      name: `${profile.firstName} ${profile.lastName}`,
      role: profile.role,
      summary: profile.summary,
      email: profile.email,
      links: {
        site: siteUrl,
        linkedin: profile.linkedinUrl,
        github: profile.githubUrl,
      },
      techStack: techTags.map((tag) => tag.label),
    },
    trayectoria: {
      education: education.map(toTrayectoriaEntry),
      courses: courses.map(toTrayectoriaEntry),
      volunteer: volunteer.map(toTrayectoriaEntry),
    },
    projects,
    posts,
  }
}

/**
 * Adapts a page's markdown for the assistant, leaving code untouched:
 * - images become `[Imagen: alt]`, since the assistant cannot see them and
 *   their paths mean nothing outside the site;
 * - links to the site's own pages (`/blog/…`) become absolute, so the
 *   assistant can hand them to a visitor on another domain.
 */
export function toKnowledgeMarkdown(markdown: string, site: string): string {
  const siteUrl = normalizeSiteUrl(site)
  return outsideCode(markdown.trim(), (prose) =>
    prose
      .replace(MARKDOWN_IMAGE_RE, (_, alt: string) => imagePlaceholder(alt))
      .replace(HTML_IMAGE_RE, (tag) => imagePlaceholder(HTML_ALT_RE.exec(tag)?.[2] ?? ''))
      .replace(ROOT_RELATIVE_LINK_RE, `](${siteUrl}/`),
  )
}

/** Serves /knowledge.json in dev and emits it into dist/ on build. */
export function knowledgePlugin(options: { site?: string } = {}): Plugin {
  const site = normalizeSiteUrl(options.site ?? process.env.SITE_URL ?? DEFAULT_SITE_URL)
  let contentDir = ''
  let base = '/'
  // Built on every request and build, never cached: it is cheap, and an edit
  // to any markdown file then shows up without restarting the dev server.
  const render = () => `${JSON.stringify(buildKnowledge({ contentDir, site }), null, 2)}\n`

  return {
    name: 'about-me:knowledge',
    configResolved(config) {
      contentDir = join(config.root, 'content')
      base = config.base
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== `${base}${KNOWLEDGE_FILE}`) {
          next()
          return
        }
        try {
          const json = render()
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.end(json)
        } catch (error) {
          next(error)
        }
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: KNOWLEDGE_FILE, source: render() })
    },
  }
}

// --- content ---------------------------------------------------------------

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/

interface ContentFile {
  slug: string
  file: string
  data: Record<string, unknown>
  body: string
}

/**
 * Reads every entry of a collection: one folder per entry, holding its
 * index.md. Folders starting with "_" are the author's scratch space, and a
 * folder without index.md never renders on the site (scripts/
 * check-content-images.mjs fails the build for it), so both are skipped.
 * A missing collection folder just means it has no entries yet.
 */
function readCollection(contentDir: string, collection: 'projects' | 'blog'): ContentFile[] {
  const dir = join(contentDir, collection)
  if (!existsSync(dir)) return []

  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => ({ slug: entry.name, file: join(dir, entry.name, 'index.md') }))
    .filter(({ file }) => existsSync(file))
    .map(({ slug, file }) => ({
      slug,
      file,
      ...splitFrontmatter(readFileSync(file, 'utf8'), displayPath(contentDir, file)),
    }))
}

/** A content file's path as the author knows it: content/blog/x/index.md. */
function displayPath(contentDir: string, file: string): string {
  return relative(dirname(contentDir), file)
}

/** Same split as parseFrontmatter() in src/content/markdown.ts. */
function splitFrontmatter(raw: string, file: string): Pick<ContentFile, 'data' | 'body'> {
  const match = FRONTMATTER_RE.exec(raw)
  if (!match) return { data: {}, body: raw }

  let data: unknown
  try {
    data = parseYaml(match[1] ?? '')
  } catch (error) {
    throw new Error(`${file}: el frontmatter no es YAML válido`, { cause: error })
  }
  const isRecord = typeof data === 'object' && data !== null && !Array.isArray(data)
  return { data: isRecord ? (data as Record<string, unknown>) : {}, body: match[2] ?? '' }
}

function toTrayectoriaEntry({ title, subtitle, tags }: TrayectoriaItem): TrayectoriaEntry {
  return { title, subtitle, tags }
}

// --- markdown --------------------------------------------------------------

/** Fenced code blocks (``` or ~~~) and inline code spans. */
const CODE_RE = /^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[^\n]*$|`[^`\n]+`/gm
const MARKDOWN_IMAGE_RE = /!\[([^\]]*)\]\([^)]*\)/g
const HTML_IMAGE_RE = /<img\b[^>]*>/gi
const HTML_ALT_RE = /\balt\s*=\s*(["'])(.*?)\1/i
/** `](/path` but not the protocol-relative `](//host`. */
const ROOT_RELATIVE_LINK_RE = /\]\(\/(?!\/)/g

/** Applies `transform` to the prose between code blocks and spans. */
function outsideCode(markdown: string, transform: (prose: string) => string): string {
  let result = ''
  let last = 0
  for (const match of markdown.matchAll(CODE_RE)) {
    result += transform(markdown.slice(last, match.index)) + match[0]
    last = match.index + match[0].length
  }
  return result + transform(markdown.slice(last))
}

function imagePlaceholder(alt: string): string {
  const description = alt.trim()
  return description ? `[Imagen: ${description}]` : '[Imagen]'
}

// --- values ----------------------------------------------------------------

function normalizeSiteUrl(site: string): string {
  if (!URL.canParse(site)) throw new Error(`SITE_URL no es una URL absoluta: "${site}"`)
  return site.replace(/\/+$/, '')
}

function text(value: unknown, fallback = ''): string {
  return value === undefined || value === null ? fallback : String(value)
}

function optionalText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

function list(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : []
}

/**
 * A post's date as YYYY-MM-DD. The blog lists posts by date, so one without a
 * valid date is a content mistake, and it fails the build instead of sorting
 * at random.
 */
function isoDate(value: unknown, file: string): string {
  const date = typeof value === 'string' ? value.trim() : ''
  const parsed = new Date(`${date}T00:00:00Z`)
  // The round trip rejects impossible days such as 2026-02-30, which Date
  // would otherwise roll over into March.
  const isValid =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().startsWith(date)
  if (!isValid) {
    throw new Error(`${file}: "date" debe ser una fecha real en formato YYYY-MM-DD (llegó ${JSON.stringify(value)})`)
  }
  return date
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}
