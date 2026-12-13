# Portfolio

Lizaveta Kukharava’s UX portfolio, built as a static Astro site with Bun and Vite+.

## Local development

Run `direnv allow` once with Nix and direnv, or enter the shell with `nix develop path:.`.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). Edit projects in
`src/data/projects.ts` and page sections in `src/components/`.

## Checks and deployment

- `bun run check` — lint, check CSS formatting, and run Astro diagnostics.
- `bun run test` — build the site and run the test suite.
- `bun run build` — generate `dist/`. Use `bun run preview` to inspect it locally.

Pushes to `master` trigger the [GitHub Pages workflow](.github/workflows/deploy.yml),
which checks, tests, and deploys `dist/`.
