# Chess Vision Trainer

The trainer runs entirely in the browser using the positions already saved in
`backend1/data/processed/positions.jsonl`. No Express server, database, or position
generation is needed to use the site. The position file is downloaded once per
page visit, and the existing piece-count filters are applied in the browser.

## Run locally

Install Node.js 24, then run these commands from the repository root:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. On Windows PowerShell, use `npm.cmd` if execution
policy prevents running `npm.ps1`.

## Build and preview

```sh
npm test
npm run build
npm run preview
```

The root `dist/` folder is the complete static website. Vite compiles the browser
TypeScript and includes the saved positions, stylesheet, and piece images. Asset
paths are relative so the site works under a GitHub repository URL or custom domain.
Use an HTTP server to preview it; opening the HTML through `file://` will not work
with the module and position loading.

## GitHub Pages

1. In the repository's **Settings > Pages**, set **Source** to **GitHub Actions**.
2. Commit and push these changes, including the root `package-lock.json`, to
   `main` or `master`.
3. The **Deploy GitHub Pages** workflow builds and publishes `dist/`. Its deployment
   output provides the live URL. It can also be started from the Actions tab.

For the current repository, the expected URL is
`https://svsd007.github.io/VisionTrainer/`.

To update the available positions, update the existing JSONL file and push again.
The `.idx` files and Node-only scripts in `backend1/src/` are retained as local
data-preparation tools; they are not included in the deployed site.

## Browser checks

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

These checks serve the production build under `/VisionTrainer/` to catch broken
project-site asset paths, and exercise loading, filtering, hiding, and resetting.
