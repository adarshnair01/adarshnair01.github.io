# adarshnair.in

Personal portfolio of **Adarsh Nair**, Data Science Manager & ML Engineer.
Live at **https://adarshnair.in**.

Built with React 19, Vite, Tailwind CSS and Framer Motion in an interactive manga & anime visual theme featuring custom character poses, cursor-tracking standees, comic panels, and mini-games.

## Run locally

```bash
npm install
npm run dev      # start the dev server
npm run lint     # check the code
npm run build    # production build into dist/
```

## Deploying

Every push to `master` runs `.github/workflows/deploy.yml`, which lints, builds and
publishes `dist/` to the `gh-pages` branch (GitHub Pages, custom domain via `public/CNAME`).

## Where things live

| What | Where |
|---|---|
| Links (GitHub, LinkedIn, email, résumé) | `src/siteConfig.js` |
| Colours and fonts | `tailwind.config.js`, `src/index.css`, `index.html` (font link) |
| Manga UI primitives (headings, speech bubbles, SFX, backdrop) | `src/components/MangaUI.jsx` |
| Cursor-tracking pose hook | `src/hooks/useCursorFollow.js` |
| Character expression presets | `src/data/characterExpressions.js` |
| Page sections | `src/components/` (`Hero`, `About`, `Experience`, `Projects`, `QuickGames`, `Footer`) |
| Mini-games | `src/components/games/` |
| SEO, link-preview tags, structured data | `index.html`, `public/og-image.jpg`, `public/sitemap.xml` |

### Updating the résumé link

`RESUME_URL` in `src/siteConfig.js` currently points to LinkedIn. To link a PDF instead,
add the file to `public/` and set `RESUME_URL` to its path, e.g. `'/Adarsh_Nair_Resume.pdf'`.
