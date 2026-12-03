# resume-ats

Bilingual, single-column resume for Junior Orlando Cantor Arévalo. The application keeps the resume in the browser and exports selectable-text PDF through the browser print engine and DOCX through `docx`.

## Development

```sh
npm install
npm run dev
```

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The DOCX suite inspects `word/document.xml` for tables, images, dark fills, placeholders, and linear section order. The Playwright suite creates real PDFs in dark mode, extracts their text, and checks page counts and print colors.

## Cloudflare Turnstile

The phone is assembled after the app loads and is revealed by a user action in the web view. PDF and DOCX exports always include complete contact information. To add optional Cloudflare Turnstile protection, create a Turnstile widget in Cloudflare and set `VITE_TURNSTILE_SITE_KEY` in the deployment environment. The site key is public by design; Turnstile verification must remain optional because this static site has no server-side secret verification.

## Deployment

`npm run build` produces `dist/`. Vercel uses `vercel.json` and can deploy automatically when the repository is connected to the Vercel project. The GitHub Actions workflow runs verification on pushes and pull requests. GitHub Pages deployment is optional: enable Pages with GitHub Actions as its source, then run `.github/workflows/ci-and-pages.yml` manually with `deploy_pages` enabled. Relative Vite asset paths support both root and subpath hosting.
