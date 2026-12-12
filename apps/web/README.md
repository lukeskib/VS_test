# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Styling baseline

The app now includes a first-pass design token baseline in `src/index.css` using CSS custom properties for color, spacing, radius, elevation, and typography. Shared shell/panel/form/link/table styles consume these tokens to keep the gold-on-black UI consistent.

The Stitch migration layer is now available via Tailwind in `tailwind.config.ts` with global utilities in `src/styles/globals.css`. Core flow pages use this Tailwind layer, while legacy routes continue to use existing token-based CSS.

## Accessibility baseline

Recent hardening adds stronger `:focus-visible` treatment across interactive controls, explicit ARIA labels for form/navigation regions, semantic `role="status"`/`role="alert"` messaging, and reduced-motion handling via `prefers-reduced-motion`. Color tokens were also tuned to keep muted text and subtle borders readable against the dark theme.

## Testing

- Run web tests: `pnpm test`
- Run in watch mode: `pnpm test:watch`
- Run the browser smoke test: `pnpm test:e2e`

## Runtime configuration

- Copy `.env.example` to `.env.local`.
- Set `VITE_API_BASE_URL` to your API base URL (local value: `http://localhost:8080/api/v1`).

For shared preview deployments, point `VITE_API_BASE_URL` to your deployed API (for example `https://api.example.com/api/v1`).
If `VITE_API_BASE_URL` is unset, local browser hosts use `http://localhost:8080/api/v1`. Preview/production builds show an explicit configuration error and do not send API requests to the static Web origin.

### Browser smoke prerequisite

The smoke test starts Vite automatically on `http://localhost:5173`. It uses your configured
`VITE_API_BASE_URL`, so for local runs start PostgreSQL and the API first (and run migrations once):

```bash
pnpm --dir apps/api migrate
pnpm --dir apps/api dev
```

Then, in another terminal:

```bash
pnpm test:e2e
```

For a new machine, install the Chromium test browser once:

```bash
pnpm --dir apps/web exec playwright install chromium
```

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
