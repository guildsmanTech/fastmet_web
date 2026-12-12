# FastMet Web

## Local setup

Use **Node.js 24.x** and **npm**. The supported Node.js range is declared in
`package.json`; `.nvmrc` selects version 24 for developers using nvm.

From the `fastmet_web` folder:

```bash
nvm install
nvm use
node --version
npm ci
npm run dev
```

If you do not use nvm, install Node.js 24.x before running the npm commands.
Use `npm ci` with the committed `package-lock.json` for reproducible installs.
Configure any required local environment values with your team before running
features that connect to external services; do not commit credentials.

```bash
npm run lint     # Check code
npm run build    # Type-check and create the production build
npm run preview  # Preview the production build locally
```

Use Node.js 24.x in deployment and CI environments as well. npm normally warns
about incompatible Node.js versions; the engines declaration does not switch
Node.js automatically.

## Fleet registration

Apply at `/fleet/register` with company details, a dispatch number, owner contact
information and ID, an authorized representative, and business documents. Use
**Same as owner** when the owner represents the company. The form reuses the
owner's details and ID and asks for the representative's position. Independent
representatives need their own ID and an authorization letter. See the [Fleet application guide](docs/fleet-applications.md).

Choose **Continue to review** to check your application and preview the selected
documents. Use **Edit** or **Back** to make changes. Accept the terms and
complete CAPTCHA in review to submit.

Verify your company email within 30 days of applying. Verification links expire
after 24 hours, but you can request another link or correct the email from
the browser you used to apply while the registration is still open.

If the 30-day window ends before you verify, start a new application at
`/fleet/register` with the same Business TIN and your current company email.
If you lose access to the original browser or inbox before then, contact FastMet
support.

## Vite template reference

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
