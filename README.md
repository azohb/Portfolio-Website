# Portfolio

Personal site for Zohaib Ali — [zohaib.technology](https://zohaib.technology).

Next.js App Router, statically exported and served from GitHub Pages. There is
no server behind it: every route is a flat file, and nothing calls out to a
third party at runtime (fonts are self-hosted by `next/font`, so there is no
Google Fonts request).

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

## Checks

The deploy workflow runs all three and refuses to publish if any fail.

```bash
npm run typecheck
npm run lint
npm run build      # writes the static site to out/
```

## Layout

| Path                | What lives there                                              |
| ------------------- | ------------------------------------------------------------- |
| `lib/content.ts`    | All copy — profile, projects, experience, stack. Edit here.    |
| `app/globals.css`   | Every colour and font token. No raw hex belongs in a component.|
| `components/`       | Section components, plus the cursor/palette/easter-egg layer.  |
| `public/projects/`  | Pre-compressed `.webp` screenshots. Images are unoptimised at  |
|                     | build time, so compress before committing.                     |

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which typechecks,
lints, builds and publishes `out/` to GitHub Pages.

Two things pin the custom domain, and they must agree:

- `public/CNAME` — copied to the site root, tells Pages which domain to serve.
- `siteUrl` in `lib/content.ts` — drives `metadataBase`, the canonical link,
  `robots.txt` and `sitemap.xml`.

`public/.nojekyll` stops Pages hiding the `_next/` directory.

## Social card

`public/og.png` is committed, not generated during the build — GitHub Pages
types files by extension, and Next's `opengraph-image` convention emits an
extensionless file that crawlers reject. Regenerate it after changing the name,
role or palette:

```bash
npm run og
```
