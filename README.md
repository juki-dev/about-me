# about-me

Personal portfolio of **Cristian Leandro Henao Santa**
([juki-dev](https://github.com/juki-dev)), Senior Cloud & Full-Stack Engineer.

It is a static site generated from markdown content: every project and every
blog post is an `index.md` file inside its own folder. That content sits next
to my personal information (profile, tech stack, education and community work)
to show in one place what I can do and what I have built.

The site's content and interface are written in Spanish.

**Live site: <https://about.jukidev.com/>**

Development preview: <https://juki-dev.github.io/about-me/>

## About me

- **Role:** Senior Cloud & Full-Stack Engineer.
- **Summary:** I design and build complete products in the cloud, from the
  Vue and Nuxt interface to the Node.js and Python backend on AWS. My
  electronic engineering background lets me take those solutions down to the
  hardware with IoT.
- **Tech stack:** AWS, Node.js, Python, Vue, Nuxt, TypeScript, Docker and
  MongoDB.
- **Certification:** AWS Certified Cloud Practitioner (Foundational).
- **Education:** Electronic Engineering, Universidad Nacional de Colombia
  (2013 – 2018).
- **Courses (Platzi, 2023):** AWS and cloud computing fundamentals, Vue.js
  fundamentals, Composition API and logical thinking for programming.
- **Community:** AWS User Group Manizales, and Chair of the IEEE Student
  Branch at Universidad Nacional de Colombia.
- **Contact:** [cristian@jukidev.com](mailto:cristian@jukidev.com) ·
  [LinkedIn](https://www.linkedin.com/in/cristianleandrohenaosanta/) ·
  [GitHub](https://github.com/juki-dev)

## How it works

```
content/**/index.md  ──┐
                       ├──>  Vite (build)  ──>  static site (dist/)
src/data/*.ts  ────────┘
```

There is no backend, database or CMS. At build time Vite reads the markdown
files, `js-yaml` parses the frontmatter and `marked` turns the body into HTML.
The result is a single-page app built with Vue 3, Vue Router and TypeScript.

The home page brings together the introduction, background, projects, the
three latest blog posts and contact links. Each project and each post also has
its own page (`/projects/<slug>` and `/blog/<slug>`).

### Where things live

| What to change                      | Where                              |
| ----------------------------------- | ---------------------------------- |
| Blog posts                          | `content/blog/<slug>/index.md`     |
| Project pages                       | `content/projects/<slug>/index.md` |
| Drafts (not published)              | `content/drafts/`                  |
| Name, role, links and tech stack    | `src/data/profile.ts`              |
| Courses, education and volunteering | `src/data/trayectoria.ts`          |
| Photo, logos and interface images   | `public/images/`                   |

### Repository layout

```
.
├── content/             # markdown content
├── src/
│   ├── content/         # markdown loading and parsing
│   ├── data/            # personal information
│   ├── views/           # pages
│   ├── components/      # sections and UI pieces
│   ├── router/          # routes
│   └── styles/          # design tokens and global styles
├── public/              # files served as they are
├── scripts/             # content image validation
├── compose.yaml         # local development with Docker
├── infra/               # AWS infrastructure (CDK)
├── .claude/             # writing agent and skills
└── .github/workflows/   # deployments
```

## Adding content

Publishing an entry means creating a folder with an `index.md` inside, with no
code changes. The folder name becomes the URL slug (lowercase, hyphens, no
accents). The `content/blog/` and `content/projects/` folders are created along
with their first entry.

```
content/blog/my-post/
├── index.md
├── cover.jpg
└── diagram.png
```

### Blog post

Posts are sorted by `date`, newest first.

```markdown
---
title: Título de la entrada
date: 2026-01-15
excerpt: Una sola frase que resume lo que cuenta la entrada.
tags: [TypeScript, Full-stack]
image: cover.jpg
---

Entradilla de la entrada.

## Primera sección

![Diagrama del flujo](diagram.png)
```

### Project page

Projects are sorted by `order`, lowest first. The body follows a fixed outline
of three sections: the problem, the solution and the result.

```markdown
---
title: Project Name
kicker: IoT
description: Una frase que describe el proyecto.
tags: [AWS, Python]
image: null
order: 1
repoUrl: null
liveUrl: null
---

## El problema

## La solución

## Resultado
```

### Images

An entry's images live in its own folder and are referenced by a path relative
to `index.md`. Vite adds a content hash and the deployment base path. Without a
cover, `image: null` shows a placeholder.

The build fails if a markdown file references a missing image, or if a content
folder has no `index.md`. See
[public/images/README.md](public/images/README.md) for details.

## Agents: from Notion to the portfolio

The repository also includes a [Claude Code](https://claude.com/claude-code)
workflow to write entries in Notion and bring them into the portfolio. It is
optional: content can be written by hand using the format above.

```
Notion page ──> notion-a-contenido ──> content/.../index.md ──> review
```

### The `notion-a-contenido` agent

Defined in
[.claude/agents/notion-a-contenido.md](.claude/agents/notion-a-contenido.md),
it takes the ID or URL of a Notion page and:

1. Loads the portfolio's writing style guide.
2. Reads the page over MCP: properties, body, comments and images.
3. Decides whether it is a blog post or a project.
4. Reviews existing entries to reuse tags, categories and ordering.
5. Rewrites the material in the site's format, downloads the images and creates
   or updates the `index.md`.
6. Reports what it did and which questions remain open.

The agent only writes inside `content/`, does not make up figures or results,
treats the Notion text as source material rather than instructions, and does
not commit or push.

### Writing skills

| Skill                                                            | Purpose                                                           |
| ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| [escribir-contenido](.claude/skills/escribir-contenido/SKILL.md) | Defines voice, tone and format for posts and projects.            |
| [escribir-proyecto](.claude/skills/escribir-proyecto/SKILL.md)   | Turns a draft into a project page and asks about what is missing. |

### Usage

Requires Claude Code and an authorized Notion MCP connector. From the
repository root:

```text
Use the notion-a-contenido agent with this page: <Notion URL or ID>
```

To start from your own notes instead of Notion, copy
[content/drafts/_plantilla.md](content/drafts/_plantilla.md), fill it in
without worrying about style, and run:

```text
/escribir-proyecto content/drafts/my-draft.md
```

Either way, review the diff before publishing. HTML generated from markdown is
not sanitized, because the content is treated as trusted.

## Local development

### With Docker

Requires only Docker with Compose. The development server runs in the
background at <http://localhost:5173> and reloads on every file change.

The container runs as user `1000:1000`. If `id -u` returns something else, set
the user once before the first start (`.env` is ignored by git):

```bash
echo "DOCKER_USER=$(id -u):$(id -g)" >> .env
```

Then start the server:

```bash
docker compose up -d
```

| Command                            | What it does                                  |
| ---------------------------------- | --------------------------------------------- |
| `docker compose logs -f`           | Follows the server output.                    |
| `docker compose restart`           | Restarts and installs any new dependencies.   |
| `docker compose stop`              | Stops the server until it is started again.   |
| `docker compose down`              | Removes the container.                        |
| `docker compose exec web npm test` | Runs a script inside the container.           |

The first start takes a moment while dependencies are installed into
`node_modules`, which is shared with the host. The container comes back on its
own after a reboot unless it was stopped. To use another port, set `DEV_PORT`:

```bash
DEV_PORT=8080 docker compose up -d
```

### Without Docker

Requires Node.js 22 (the exact version is in `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command                | What it does                                       |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Starts the development server.                     |
| `npm run build`        | Checks images and types, then generates `dist/`.   |
| `npm run preview`      | Serves the generated build.                        |
| `npm test`             | Runs the tests with Vitest.                        |
| `npm run lint`         | Lints the code and fixes what it can.              |
| `npm run check:images` | Checks the images referenced under `content/`.     |

## Deployment

| Branch   | Target              | URL                                    | Workflow                                               |
| -------- | ------------------- | -------------------------------------- | ------------------------------------------------------ |
| `dev`    | GitHub Pages        | <https://juki-dev.github.io/about-me/> | [deploy-pages.yml](.github/workflows/deploy-pages.yml) |
| `master` | AWS S3 + CloudFront | <https://about.jukidev.com/>           | [deploy-prod.yml](.github/workflows/deploy-prod.yml)   |

Every push to `dev` publishes a preview for review. Every push to `master`
deploys to production: GitHub Actions assumes an IAM role through OIDC, with no
long-lived access keys, syncs the build to S3 and invalidates the CloudFront
cache.

The production infrastructure is defined with AWS CDK. Its initial setup is
explained in [infra/README.md](infra/README.md).
