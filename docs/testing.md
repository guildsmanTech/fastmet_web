# Website tests

Tests live in `src/__tests__/`, grouped into `api`, `schemas`, `helper`, and `components`. Shared sample data lives in `src/__tests__/fixtures/`.

Run from `fastmet_web`:

- `npm test` runs the Vitest suite once.
- `npm run test:watch` reruns affected tests during development.
- `npm run test:coverage` prints coverage and writes an HTML report to `coverage/index.html`.

Tests cover Fleet application normalization, local and international mobile formats across dispatch, owner, and representative fields and rejection of malformed or oversized numbers, required uploads, review validation without agreement, both representative modes and shared-mode multipart omission, file limits, terms acceptance, email-change requests, retry responses, server and network errors, phone and date formatting, peso formatting, checkout URLs, supported email domains, quote pricing, and the public support email link.

Tests use synthetic files and mocked network requests. They never submit applications, send emails, or upload documents to Cloudinary. They run in Node with browser-compatible File, FormData, and Response APIs. They do not replace browser checks for visual layout, focus, or accessibility.

## Fleet registration in Chromium

The review flow was checked at 320, 390, 768, and 1440 px with synthetic documents, mocked reCAPTCHA callbacks, and intercepted API requests. To repeat the checks, open `/fleet/register` and keep the Network panel visible.

The full-screen layout and name editing were also verified at 320, 375, 390, and 430 px in Chromium and WebKit mobile emulation. The checks simulated a reduced visual viewport for the keyboard. The desktop dialog was verified at 1440 px in Chromium. Physical iOS Safari testing remains separate from these checks.

Automatic phone prefixes were verified at 390 px in Chromium and WebKit mobile emulation. The checks covered clipboard paste, prefix deletion, caret and selection restoration after overflow, canonical review values, and mocked multipart submissions in both representative modes.

1. Check form and review at 320, 375, 390, and 430 px. Verify edge-to-edge layout, scroll lock, active section tab visibility, and primary-first stacked actions. Scroll the last field fully above the footer. On iOS Safari, repeat with the keyboard and browser toolbar opening and closing, and check that the controls clear the safe areas.
2. For dispatch, owner, and representative numbers, check that untouched fields are empty. Type `123` and verify `09123`. Type each prefix a digit at a time and paste formatted numbers with and without `09`. Use Backspace and Delete to remove the prefix, clear the entire field, and replace selected digits. Try an oversized replacement and check that the previous value and selection are restored. For each first and last name, type or paste digits and punctuation, edit in the middle, and check the caret. Check accented letters, apostrophes, compound names, and whitespace trimming. Compare the placeholders and confirm that separators alone show a validation error.
3. Toggle Same as owner on and off with the keyboard. Check the switch, the notice, and the representative completion indicator. Confirm that `Owner` is editable and independent entries and files return. Try a Position with digits or punctuation alone, then correct it to a title such as `Sr. Director (Sales & Ops)`. Try a TIN with letters or mixed grouping, then correct it to `001-002-003-007`. Verify the inline errors, section completion indicators, and normalized review values.
4. Use Review and Continue to review, first with missing fields and then with a complete application. Check focus in visual order, the shared ID, compact Preview rows, long filenames, and the native PDF viewer. Rotate portrait and landscape images through four quarter-turns at different zoom levels and pan to the edges. Reset zoom, close with Escape, and verify focus, scroll restoration, and the default zoom and rotation on reopening. Check that previews send no registration requests and leave the files intact. Open each Edit destination, remove and replace a document, and use Return to review. Confirm revoked preview URLs and verify that Back preserves the draft.
5. Confirm that Review, Edit, Back, and invalid final submissions send zero registration and verification requests. Check agreement and CAPTCHA reset on editing, CAPTCHA expiry and provider error, and token clearance when resizing the widget or retrying a submission.
6. Intercept a final submission and exercise duplicate clicks, a field error, a TIN conflict, a 429 retry warning, a general failure, and a 201 receipt. Check that the shared multipart excludes independent fields and files. The verification session request should start only after the successful redirect.
