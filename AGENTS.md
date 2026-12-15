# AGENTS.md — fastmet_web

Instructions for every AI coding agent (Claude Code, Codex, Cursor) and for humans. `CLAUDE.md` only imports this file, so all agents read the same rules. Put project guidance here, not in an agent's private memory or settings.

<!-- Section "Team working standard" is identical in fastmet_backend/AGENTS.md and fastmet_web/AGENTS.md. Change both together. -->
## Team working standard

Follow these rules exactly, whichever model you are. When a rule conflicts with a habit of yours, the rule wins. When something isn't covered, copy what the surrounding code does.

### Before changing code
- Read this file and the code you're about to change. Search for an existing helper, component or pattern before writing a new one.
- Work on a branch off `dev` (`feat/<topic>`, `fix/<topic>`). Never commit to or push `main`: it deploys to production. Only commit or push when the human asks.
- Ask the human first before you:
  - add or upgrade a dependency
  - change an API response, route, or socket event that a client uses
  - add, rename or remove an env var
  - delete data, database collections or stored files
  - touch payments, bond (security deposit), subscriptions or rewards
  - change deploy files (`.github/`, `deploy.sh`, `vercel.json`)
- Never open, print or commit `.env` files, keys or secrets.

### Scope
- Change only what the task needs. No drive-by refactors, renames or reformatting of lines you didn't otherwise change. Keep each file's existing style (quotes, brace spacing, import order). If you notice another problem, report it instead of fixing it.
- The mobile apps aren't launched. Don't write compatibility code for old app builds or old API shapes. The one exception is driver support chat, which is live in production.
- Production data does exist. If a change affects existing records, write a one-off script in `fastmet_backend/src/scripts/` with a `--dry-run` mode. Don't add code that tolerates old data shapes forever.
- No dead code, no commented-out code, no TODO without a reason.

### API contract (backend ↔ clients)
- Backend responses use exactly these shapes:
  - success: `{ success: true, ...payload }`
  - error: `{ success: false, message }`
  - validation: `{ success: false, message: "Validation failed", errors: [{ field, message }] }`
  - Extra fields are allowed (`code`, `retryAfterSeconds`), but keep these keys.
- Before changing an endpoint or socket event, search every client that uses it:
  - `fastmet` (client app)
  - `fastmet_driver`
  - `fastmet_admin`
  - `fastmet_web`
  - the FastMet Fleet website (separate repo)
- Change the backend first, then the clients. List any client you couldn't update under **Needs action** in your report.

### Security
- Validate every request body, query and param with Zod at the boundary. Use `z.strictObject` for bodies.
- Public endpoints get a rate limit, plus a CAPTCHA before any expensive work (uploads, emails, paid third-party calls).
- Take the caller's identity from the verified session (`req.user`, `req.admin`, `res.locals`), never from the body. Scope every query to it.
- Never log or return secrets, tokens, passwords, OTP codes, signed URLs or full personal data. Log ids.
- Escape any user- or admin-written text you put into HTML (emails, server-rendered pages).

### Errors and logging
- Don't swallow errors. Every `catch` must either handle the failure (roll back, clean up, or map a known error to a specific status) or rethrow.
- When you log a failure, say what failed and include ids: `console.error("[area] what failed", { id, reason })`.
- An optional feature must never stop the server from starting. Check its config when it's used, and log once if it's missing.

### Checks (definition of done)
- Run the checks under **Commands** for this repo. If you changed shared code, run the full test suite.
- Add or update tests for the behavior you changed: the main path, the main failure paths, and who is allowed to call it.
- Never say a check passed unless you ran it and saw the result. If you couldn't run something, say so.

### Docs
- Update this file in the same change when you add a convention, env var, route group, worker or cross-repo contract. Feature handoff notes go in `docs/`.
- Record team decisions here or in `docs/`, never only in your own memory, so the other agents see them too.
- Keep this file under 32 KiB (Codex stops reading project docs past that by default).

### Writing style (comments, docs, logs, UI text, commit messages)
- Plain English, short sentences, no filler. Comments explain why, not what.
- No emojis in code, logs, docs or commit messages.
- Messages shown to users say what happened and what to do next.

### Commit messages
`type(scope): summary`. Example: `fix(fleet): verify captcha before buffering uploads`.
- `type`: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`.
- `scope`: the feature area (`fleet`, `auth`, `booking`, `subscription`). Optional.
- `summary`: imperative, lowercase, no period, 72 characters or fewer.
- Optional body: why the change was made, plus anything the deployer must do (env vars, scripts).
- One logical change per commit. Never mix formatting with behavior changes.

### Plans
For work that spans several files or repos, write a plan before coding and wait for the human's approval. A plan has four parts:
- Context: why the change is needed.
- Changes: what changes, per repo and file.
- Decisions: anything the human needs to decide.
- Verification: how you'll check it works.

### Code reviews
List findings most severe first, one per line:
`[severity] path:line — problem. Scenario: input → wrong result. Fix: suggestion.`
- `blocker`: a bug, security hole or data loss.
- `should-fix`: a broken standard from this file, or a missing test.
- `nit`: minor.

End with one verdict: `ready`, `ready after blockers`, or `not ready`.

### Final report
End every task with this, and keep it short:
```
**Summary** — 1–3 sentences: what changed and why.
**Changed** — `path` — one line each (group similar files).
**Checks** — each command you ran and its result; what you didn't verify.
**Needs action** — env vars, scripts to run, other repos to update, deploy order. "None" if nothing.
```

---

## Commands

- `npm run dev`: Vite dev server (bound to all interfaces via `--host`).
- `npm run build`: type-check (`tsc -b`), then a production build to `dist/`.
- `npm run lint`: ESLint over the repo.
- `npm run preview`: serve the built `dist/`.
- `npm test`: vitest (`src/__tests__/`: schemas, API wrappers, page metadata and the blog post middleware). Single file: `npx vitest run src/__tests__/api/fleetApplications.test.ts`.
- Package manager is npm (Node 24). Don't regenerate `package-lock.json` unless `package.json` changed.

Done means `npm test`, `npm run build` (which catches type errors) and `npm run lint` all pass.

## Stack

React 19 + TypeScript + Vite 7. Supporting libraries:
- Tailwind CSS v4, configured in `src/index.css` via `@theme` (no `tailwind.config`)
- shadcn/ui ("new-york" style, primitives in `src/components/ui/`)
- TanStack Query
- React Router v7 (data router)
- Zod v4 for form validation
- `react-helmet-async` for per-page SEO tags (through `PageMeta`)
- `@vercel/functions` for the blog post middleware (`next()`)

Import alias `@/` → `src/`.

Theme colors are CSS variables exposed as Tailwind tokens (`bg-primary`, `hover:bg-primary-hover`, `text-secondary`, etc.). Use these, never hard-coded hex values. The font is Montserrat.

## Web conventions
- **UI:** build from `src/components/ui/` (shadcn) and the existing page components (`PageContainer`, `ClosingCallToAction`, and others) before adding new ones.
- **API calls:** go through `src/api/*.ts`. Each wrapper parses the backend envelope (`{ success, message, errors: [{ field, message }] }`) and returns a typed result. Components never call `fetch` directly.
- **Form schemas** in `src/schemas/` mirror the backend's Zod rules (same limits and formats). Change both together.
- **New public routes:** add a lazy route in `src/App.tsx`, an entry in `pages` (`src/constants/pageMetadata.ts`) rendered with `<PageMeta>`, a rewrite in `vercel.json`, and a `public/sitemap.xml` entry if it's indexed. `src/__tests__/lib/pageRouting.test.ts` fails when these drift apart.
- **Accessibility:** labels tied to inputs, errors linked with `aria-describedby`, focus moved to the first invalid field, keyboard-usable dialogs.

## Architecture

FastMet is a delivery and logistics service in Bulacan / Greater Manila, Philippines. This repo is the marketing website plus a few functional flows backed by a separate API (`VITE_API_URL`).

**Routing (`src/App.tsx`)** has two route trees:
- Routes under `RootLayout` get the site header, footer, scroll helpers and the `RewardModal`. The modal is hidden on `/legal`, `/blog`, `/delete-account`, `/subscription` and `/fleet` (see `src/layout/RootLayout.tsx`).
- `/app-view/*` routes render **without** site chrome. They're embedded in the FastMet mobile apps' webviews (user registration, legal pages). When you change a page that has both a web and an app-view version, update both.
- Legal pages take a `:type` param (e.g. `user` / driver) and render structured content from `src/constants/legal.ts` through `LegalContentRenderer`.

**Page metadata (SEO and link previews).** Facebook, Messenger and other link previews don't run JavaScript, so each page's tags must be in its HTML.
- `src/constants/pageMetadata.ts` holds every page's title, description, image and robots rule. `src/lib/pageHead.ts` turns an entry into head tags for both React and the HTML.
- `vite.page-metadata.ts` writes home's tags into `index.html` and every other page into `<path>/index.html` at build. `vercel.json` rewrites each URL to its file; the catch-all stays last.
- `middleware.ts` (Vercel Routing Middleware, `/blog/:slug` only) loads the post from `GET /api/blogs/:slug` and fills the same block in the built `index.html`. Missing post: 404 with noindex. Backend error or timeout: 503 with the plain page, so crawlers retry. If it can't load the page HTML, it falls back to the normal page with `next()`. It reads `VITE_API_URL` at request time. `npm run preview` doesn't run it.
- `<PageMeta>` removes the tags written into the HTML (`data-page-static`) and sets the same ones through Helmet, because React 19 doesn't adopt existing head tags.
- Hidden pages (`noindex: true`) get no canonical URL. `noTracking` also drops the Meta Pixel: `/track/*` and `/app-view/*` URLs carry share tokens and session ids. `index.html` checks the same paths at runtime.

**Data layer:** `src/api/*.ts` are plain `fetch` wrappers against `${API_URL}`. `src/hooks/use*Queries.ts` wrap them in TanStack Query hooks. The global `QueryClient` uses `staleTime: Infinity` and `retry: 1`, so data is never refetched automatically; invalidate explicitly or set per-query options when freshness matters. Types live in `src/types/`, Zod schemas in `src/schemas/`.

**Driver subscription flow (`/subscription`, `src/api/subscription.ts`)** is the most involved feature.
The admin's **Show subscriptions on the website** switch controls both subscription routes and their website entry points. The website reads `GET /api/web/driver/subscription/visibility` and hides them until the API reports `visible: true`. Direct links redirect to `/partner-driver` when hidden.

1. **Login:** text-in by mobile number, or a code to a verified driver email.
   - reCAPTCHA v2 token → `text-in-web` (purpose `subscription`, polled until the text arrives) or `send-otp-driver-subscription-email` → `verify-otp-email`. Either returns a `verifyToken` → `POST /api/web/driver/session`, which returns a web session token.
   - The session (and checkout) is refused with `code: "PHONE_NOT_VERIFIED"` until the driver verifies a mobile number in the app. For that case the login shows a "verify in the app first" card.
2. **Session:** cached in `sessionStorage` by `useSubscriptionSession`. It's tab-scoped so it survives the payment provider's redirect back to `/subscription/result`. The server re-validates on every call.
3. **API errors:**
   - Authenticated calls go through `authed()`, which throws `SubscriptionApiError` carrying `status` and `sessionExpired` (401 with `sessionExpired: true`). Callers use these to log the user out or show specific messages.
   - Unauthenticated calls return `ApiResult`, with `retryAfter` parsed from the `Retry-After` header for rate limiting.
4. **Checkout:** redirects to an external payment provider. `SubscriptionResult` polls `fetchCheckout` (3s interval, capped) until the checkout reaches a final state.

**Text-in (mobile number proof):** FastMet sends no SMS. Subscription login, account deletion and pre-registration prove a number with `POST /api/auth/text-in-web` (reCAPTCHA v2, a random browser `session` id, `purpose`), then poll `GET /api/auth/text-in-web/:attemptId?session=` until it returns a `verifyToken` (`src/api/textIn.ts`, `TextInModal`). A new code needs a new captcha. `OTPModal` is for email codes only.

**reCAPTCHA:** two versions coexist.
- v2 checkbox (`react-google-recaptcha`, `VITE_RECAPTCHA_SITE_KEY`) on forms.
- Invisible v3 (`src/lib/recaptchaV3.ts`, `VITE_RECAPTCHA_V3_SITE_KEY`) on Get a Quote. v3 is preloaded in `RootLayout` and must inject its own `?render=` script even if v2 already defined `window.grecaptcha`.
- Tokens are single-use, so fetch a fresh one for every submission.

**Fleet company applications (`/fleet`, `/fleet/register`):** hidden until launch. Routes, links, the sitemap entries, the `/fleet` rewrites and the `fleetPages()` plugin are commented out (2026-12-09); the backend's Fleet routes are too.
- Flow: `CompanyRegistrationDialog` → `CompanyRegistrationForm` (React Hook Form + `src/schemas/fleetRegistration.ts`) → `submitFleetApplication` in `src/api/fleetApplications.ts`.
- The owner and representative are separate sections. Same as owner shows only the editable Position and omits the preserved independent representative fields and files from multipart. The backend derives the shared details and retains the original checklist for historical applications.
- Review validates and summarizes the current draft before agreement and CAPTCHA. Only the final review action posts multipart to `POST /api/fleet/applications` with the v2 token in the `X-Captcha-Token` header. The backend verifies it before parsing the upload.
- The receipt opens `/fleet/verify-email`. Links open `/fleet/confirm-email` and require an explicit confirmation POST before `/fleet/awaiting-approval`. Verification proof is separate from Fleet sign-in.
- Opening email correction calls `POST /email-verification/change` with registration proof. The existing resend route accepts the replacement address. The API returns `429` with retry seconds for the existing warning styles.
- Unverified registrations expire after 30 days. The API's `registration_expired` state sends applicants back to `/fleet/register`, where they can reuse their Business TIN.
- `vite.fleet-pages.ts` emits HTML metadata for direct Fleet requests. Keep transactional routes out of the sitemap and tracker-free.
- Dispatch, owner, and representative mobiles share the local `09` normalization rule. Review opens local document previews from the current draft.
- Keep the field rules in step with the backend's `schema/fleet/applicationSchema.ts`.
- Details: `docs/fleet-applications.md`.

**Get a Quote (`/get-a-quote`)** shows standard fares from `POST /api/public/quote` in three tabs: Regular and Priority (ASAP's sub-options) and Pooling. The backend never applies surge there, so the page says prices may be higher at busy times and are confirmed in the app.

**Google Places (`src/lib/googlePlaces.ts`)** is used by Get a Quote autocomplete with a browser-restricted key (`VITE_GOOGLE_PLACES_BROWSER_KEY`). Keep the cost controls: session tokens, a 3-character minimum, and fetching only the `location` field.

## Environment

Required `VITE_*` vars (in `.env`): `VITE_API_URL` (also read at request time by `middleware.ts`, so set it in Vercel for Preview and Production), `VITE_RECAPTCHA_SITE_KEY`, `VITE_RECAPTCHA_V3_SITE_KEY`, `VITE_GOOGLE_PLACES_BROWSER_KEY`, `VITE_SUPPORT_EMAIL`.

## Deployment

Vercel (`vercel.json`) rewrites each generated page to its `<path>/index.html` and everything else to `/` for the SPA, runs `middleware.ts` for blog posts, and auto-deploys only from the `main` and `dev` branches. `public/sitemap.xml` and `robots.txt` are static; update the sitemap when adding public routes. A page that calls a new backend route must not reach `main` before that backend change is in production.
