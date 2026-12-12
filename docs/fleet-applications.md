# Fleet website and company applications

The Fleet terms are a draft for team/legal review. Resolve all marked placeholders before public launch, especially the Fleet privacy notice, identity-document processing basis, retention, contact and notification procedures. The current agreement links the existing FastMet Privacy Policy; the team must confirm it covers company applications. Privacy text references the National Privacy Commission's Data Privacy Act: https://privacy.gov.ph/data-privacy-act/.

## Website

- `/fleet`: offering, benefits, approval flow and registration calls to action.
- `/fleet/register`: the existing company application dialog. `/fleet?register=1` still opens it.
- `/fleet/verify-email`, `/fleet/confirm-email`, and `/fleet/awaiting-approval`: the email verification notice, explicit confirmation, and review status. They share the existing registration styles and do not create a Fleet login.
- `/legal/privacy-policy/fleet`: draft Fleet Terms and Conditions in the shared legal layout. Registration opens the terms in a new tab to keep the application open. The former `/fleet/terms` URL redirects here.
- Home has a static Fleet promotion linking to `/fleet`; no banner storage or dismissal is needed. Header and footer link Fleet; footer also links Fleet terms.
- Uses existing Montserrat/Tailwind tokens, PageContainer, CTAButton, Button, Lucide, React Router, Helmet and Zod. New routes are lazy-loaded. Fleet pages suppress the existing reward popup. The existing `src/assets/fleet/fleet_bg.jpg` supplies the hero background (decorative, eager/high-priority, full-bleed cover). It has not been renamed or edited. The Fleet social image is derived from the existing dashboard illustration. React Hook Form and @hookform/resolvers are now direct dependencies; the lockfile includes them.
- Two pre-existing lint errors were fixed by extracting service-area and badge variant constants into separate modules.

## Configuration and deployment

Use Node 24 and npm. Set the existing `VITE_API_URL` to the deployed FastMet backend; restart/rebuild after changes. Vite emits route-specific HTML for the public and transactional Fleet pages. Vercel serves those files at the Fleet URLs and preserves the SPA history fallback elsewhere. Public pages use canonical URLs and social cards, and Fleet landing includes breadcrumb structured data. The sitemap lists only the public landing and terms. Transactional pages begin with noindex and no-referrer metadata and omit the site tracker. The backend needs the setup in `fastmet_backend/docs/fleet-registration/`.

## Registration form

The form collects the company's dispatch number separately from the owner’s mobile number. Company Owner Information requires first and last names, mobile number, address, and a government-issued ID. Authorized Representative Information requires first and last names, mobile number, address, position, ID, and an authorization letter.

First and last names accept Unicode letters, accents, spaces, hyphens, and apostrophes. Each name needs at least one letter and is limited to 250 characters after normalization. The inputs filter unsupported characters, collapse repeated spaces, and trim on blur. Review and submission use the normalized names. With Same as owner enabled, the representative uses the latest normalized owner name.

Position requires at least one letter and accepts Unicode letters, accents, spaces, hyphens, apostrophes, periods, ampersands, and parentheses. It is trimmed and limited to 250 characters after repeated whitespace is collapsed. Business TIN accepts 9 or 12 digits, either plain or grouped by hyphens. Review shows the TIN as digits, including leading zeros. Administrators verify the submitted details against the supporting documents during review.

Dispatch, owner, and representative numbers automatically use the local `09` prefix. Typing or pasting `123` produces `09123`, and `9175550142`, `639175550142`, and `+639175550142` all become `09175550142`. Partial country prefixes stay editable until the next digit, and deletion can remove the prefix or clear the entire field. Editing filters unsupported characters and preserves the previous value and selection if the result would exceed 11 digits. Review and submission use the complete 11-digit local number.

**Same as owner** starts off. With the switch on, Position is the only editable representative field and defaults to `Owner`. An alert under the representative heading asks for any incomplete owner details or explains that the representative inherits them. The owner section is complete when its name, mobile, address and ID are valid. The shared representative section is complete when the owner section and Position are valid. Independent completion requires all representative details, including Position, ID and authorization letter. Turning the switch off restores all independent entries and files, including the independent position. The draft stays in memory.

## Applicant review

**Review** in the navigation and **Continue to review** validate all application sections. If a field is invalid, the dialog stays in editing mode and focuses the first invalid control in visual order. Review shows four summaries with the normalized values that will be sent. In shared mode, the representative summary shows the owner's name and the current Position, and the shared ID appears once under Owner.

Each summary has an **Edit** action that scrolls to the matching section and focuses its first editable field. **Back** returns to the editable form. Either path preserves values and selected files and clears agreement and CAPTCHA. Entering review again revalidates the entire application.

Document rows show a file-type icon, document label, filename, and Preview action. Below 768px, the full-width Preview action sits beneath the file details. JPG and PNG previews open in a separate viewer with zoom, reset zoom, and 90° clockwise rotation controls. Zoom and rotation start fresh each time the viewer opens. Rotation affects the preview while the selected file retains its original contents. Closing the viewer returns focus to Preview and preserves the review scroll position. PDFs open in the browser’s native viewer in a new tab. Image URLs are released when the viewer closes. PDF URLs are released when the file changes or review closes. Previews use files held in form memory.

Agreement and reCAPTCHA v2 appear after the summaries. **Submit application** validates the details, agreement and current CAPTCHA token before sending the request. CAPTCHA tokens are cleared on expiry, provider error, widget resize and after each final submission attempt.

## API contract

`submitFleetApplication` (`src/api/fleetApplications.ts`) posts `multipart/form-data` to `POST /api/fleet/applications`:

- Send a fresh reCAPTCHA v2 token in `X-Captcha-Token`. The backend checks it before reading multipart fields or files.
- Send `ownerFirstName`, `ownerLastName`, `ownerMobile`, `ownerAddress`, `ownerGovernmentId`, `repPosition`, and `sameAsOwner` alongside the company fields. With `sameAsOwner=false`, also send `repFirstName`, `repLastName`, `repMobile`, `repAddress`, `repGovernmentId`, and `authorizationLetter`. With `sameAsOwner=true`, omit the six independent fields and files. The server derives the matching values and stores one ID. Supporting files allow JPG, PNG, or PDF up to 10 MiB. Logos allow JPG or PNG. The server checks content and keeps supporting files private.
- Success is `201 { success: true, message, status: "pending", registrationSession, delivery }`. A failed email still yields a registration receipt. The app redirects to the verification notice.
- Errors are `{ success: false, message, errors?: [{ field, message }] }`. Errors for editable fields return the applicant to the first affected field with the draft and field messages intact. General errors stay in review above the footer.
- `429` adds `retryAfterSeconds`, shown in the review footer’s warning popover. The backend enforces IP, normalized email and TIN quotas. The same company email and Business TIN reservation rules still apply.
- On the verification notice, **Change email** sends `POST /email-verification/change` with the registration bearer proof. On success the address editor opens. Submitting the replacement sends `POST /email-verification/resend` with the address. The current company email changes after confirmation. The verification pages display rate warnings and retry information with the existing alert component. Opening the editor and submitting a replacement have separate backend budgets, and verification sends also use a shared resend budget.

Browser storage holds the limited registration proof for resend and address correction. Form fields, documents and link tokens are kept out of browser storage. Client validation is for usability; the backend validates independently. The backend returns success only after application persistence. Terms must be accepted; applicants receive no Fleet session or credentials at submission.

## Fleet and admin handoff

No company model, route or admin company view existed. A dedicated MongoDB collection and super-admin review endpoints were added. Company applications are separate from driver pre-registration and dual-control action requests. No full admin review UI or approval actions were added. The existing admin app still needs a company applications view consuming the protected queue; later approval work must create the company account, link accountId and send credentials to companyEmail. Vehicle and driver enrollment remain separate. The review list and document routes hold open applications until `emailVerifiedAt` is set. The Fleet requirements UI needs the new document slots and shared-ID display before handling new-format corrections. Admin review needs mode-dependent checklists and the new contact fields. Historical applications retain their original name and document checklist. See the backend Fleet registration guide for the integration contract and rate-limit configuration.

## Checks

See the [Chromium review checklist](testing.md#fleet-registration-in-chromium). Run `npm test`, `npm run lint` and `npm run build` (includes `tsc -b`). Backend: `npm run build` and `npx vitest run src/__tests__/fleetApplication.isolated.test.ts src/__tests__/fleetRequirements.isolated.test.ts`. Earlier production-preview browser checks passed at 390px and 1440px: viewport bounds, fixed footer, focus entry/return and keyboard containment, scroll lock, discard confirmation (Escape/overlay/X), query and legacy routing, validation focus, server-error retention, success inside the dialog and reduced motion. Submission responses were mocked; no real application was sent. No page errors occurred. The fixed 85% navy overlay gives conservative contrast over an all-white image of 5.12:1 for the orange heading and 8.34:1 for the white body text, satisfying AA at both widths.

## Registration dialog amendment

Below 640px, the form and review fill the dynamic viewport. The header, form section navigation, and stacked action footer stay outside the scrolling content. Safe-area padding protects controls at the screen edges, and the dialog adjusts when the software keyboard reduces the visible viewport. After editing, the primary action is Return to review.

CompanyRegistrationDialog uses the existing Radix Dialog for modal focus trapping, Escape/overlay handling and body scroll locking. It sets an accessible title/description and restores the originating button's focus (falls back to the hero button for direct query links). The dialog switches its header and presentation together. CompanyRegistrationForm keeps one React Hook Form instance for the draft, file values, agreement, dirty state, submission state and field/server errors. It uses the multipart contract above. shadcn Field/FieldSet/FieldLegend, Input, NativeSelect, Checkbox and Alert components provide the controls and error presentation. Header and action footer remain outside the scrolling form body; the dialog is full viewport on mobile and capped at 800px on desktop. Unsaved input invokes a shadcn AlertDialog discard confirmation on close, Cancel, Escape and overlay attempts. Closure is disabled while submitting to avoid losing the request result. Successful submission opens the verification notice. No draft data is saved to browser storage. Reduced-motion users get no dialog/overlay animation.

The hero matches About Us height, padding, alignment, headline/subtext and rounded CTA treatment; no reusable cross-page hero existed. Sections alternate background, muted, card and primary-tinted surfaces with border separators. The received amendment ended at “separate sections with”; simple borders are the current separator assumption.

## Form and design polish

The form uses two columns for names at 640px and above and one column on smaller screens with semantic fieldsets and legends, persistent format hints, scoped autofill tokens, 48px controls and visible input borders/focus. Validation runs on review and final submission. Edited fields validate on blur, and typing clears an existing error once the field is valid. Errors are linked through aria-describedby. Server field errors map to React Hook Form with focus moved to the first affected field; general errors remain visible above the fixed actions. File removal, client size/type checks, preview URL cleanup, retained files after server errors, and success without login are preserved. The styled discard confirmation defaults focus to Keep editing. Both dialog types honor reduced motion.

Fleet benefits and the approval process use a wider introductory column next to the details, with clearer spacing and type hierarchy. The closing CTA uses the site's dark surface and orange button. The supplied Fleet hero image is unchanged.

Applied Modern Web Guidance's `forms`, `validate-input-after-interaction` and `dialog` guides, adapting to the explicitly requested shadcn/Radix components. No native-dialog rewrite was performed because the requested existing component library takes precedence. The backend enforces conditional fields and keeps supporting documents in authenticated storage.

Verification for this refactor: lint and TypeScript/production build pass under Node 24. Browser checks at 320px, 390px and 1440px passed for initial error-free state, invalid submit focus, fixed action visibility, file type/removal, normalized multipart, duplicate/offline error retention, confirmation focus, success in the dialog, legacy redirect, keyboard containment and reduced motion. API responses were mocked; no application was submitted to production. No browser page errors were observed. Existing bundle-size and dependency annotation warnings remain.
