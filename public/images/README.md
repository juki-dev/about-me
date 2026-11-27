# Portfolio images

Images live in **one of two places**, depending on what they belong to.

## 1. Content images → inside the entry's folder

Every blog post and every project is a **folder**: an `index.md` with the text
and, next to it, the images it uses. The folder name is the URL slug.

```
content/blog/my-post/
├── index.md
├── cover.jpg
├── diagram.png
└── screenshots/
    └── before.png
```

They are referenced with a path **relative to `index.md`**, which is usually
just the file name:

```markdown
---
image: cover.jpg
---

![Diagrama del flujo](diagram.png)
![Estado previo](screenshots/before.png)
```

That is all it takes: drop the file in the folder and name it. Vite indexes the
images at build time (`src/content/images.ts`), adds a content hash and
prefixes `BASE_URL`, so the same reference works locally (`/`) and on GitHub
Pages (`/about-me/`) with no edits after deploying.

Creating an entry means creating the folder with its `index.md` inside. A
folder without an `index.md` is not published, and the build fails instead of
letting it pass silently.

Why this is preferred over `public/`:

- **Automatic cache busting.** The published name includes a content hash, so a
  changed image gets a new URL and the browser never serves the old one.
- **The build fails on a missing image.** `npm run check:images` (part of
  `npm run build`) walks every `index.md` and stops the build on a reference to
  a file that does not exist, instead of shipping a broken `<img>`.
- **An entry is a single unit.** It can be moved, archived or deleted as a
  whole, leaving no orphaned images elsewhere.
- Images under 4 KB are inlined as data URIs, with no extra HTTP request.

### Other reference forms

- Absolute URL (`https://…`) or `data:` → passed through untouched.
- `images/…` → points to `public/images/` (useful for something shared between
  entries, such as the logo).
- `/content/blog/other-post/x.png` → another entry's folder.

## 2. Interface images → `public/images/`

The profile photo, the logo and the background logos do not belong to any
markdown file: they are interface data. They live under `public/images/` and
are referenced by a path relative to `public/` (no leading `/`), for example
`images/trayectoria/unal.svg`. `src/utils/assets.ts` prefixes `BASE_URL`.

| Folder                       | Content                      | Referenced from                                 |
| ---------------------------- | ---------------------------- | ----------------------------------------------- |
| `public/images/profile/`     | Hero photo                   | `profile.photo` in `src/data/profile.ts`        |
| `public/images/logo/`        | Navigation bar logo          | `profile.logo` in `src/data/profile.ts`         |
| `public/images/trayectoria/` | Course and organization logos | `logo` field in `src/data/trayectoria.ts`       |

While a field is `null`, the interface shows a placeholder. These data paths
are **not** covered by `npm run check:images`, so a mistyped file name shows up
as a broken image: check it with `npm run dev` after changing one.
