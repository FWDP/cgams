# CGAMS V2 changelog

## P0

- Added a canonical 17-district reference directory with stable numeric IDs, separate display numbers and names, PCG codes, and PCGA codes. Existing browser-local membership, squadron, and roster relationships carry forward. Name and code values are stakeholder-supplied and await formal validation.
- Added mobile member Home, Activities, My ID, Rewards, and Profile. Member views use the existing registry and credential preview. Activities, preferences, attendance, rewards, vouchers, and recognition are fictional and browser-local.
- Added a scoped management attendance desk. A confirmed registration awards points once. A redemption checks the balance and expiration, deducts points once, and saves a fictional voucher reference.
- Added a V2 stakeholder journey and eight hub entry points, alongside the existing Full and Quick presentations. The operator walkthrough is a separate commercial entry point.
- Added a shared, confirmed **Reset demo data** control on the landing page and in management help.
- Centralized brand text and added the supplied PCGA emblem to the public CGAMS demo after the requester confirmed the commander approved public use. A neutral presentation configuration is available.

## P1

- Added fictional sponsor profiles, coverage commitments, aggregate reports, and sample invoice previews.
- Added a separate simulated Platform Operator view with editable recovery assumptions and campaign creation, placement preview, pause, and resume.
- Added a future integrations page for Quantum Chain, Stellar, Ganap Pay, Android, and iOS.

## P2

See [Production roadmap](CGAMS_PRODUCTION_ROADMAP.md). Production integrations and infrastructure are documentation only.

## Changed files

| Area | Files |
| --- | --- |
| District references and workbook format | `app/districts.ts`, `app/model.ts`, `app/sheets.ts`, `public/*roster*.xlsx` |
| Branding and navigation | `app/branding.tsx`, `app/layout.tsx`, `app/page.tsx`, `app/ui.tsx`, `app/style.css`, `public/branding/pcga-logo.webp`, `.gitignore` |
| Member and organizational workflows | `app/admin-ui.tsx`, `app/member-ui.tsx`, `app/member-experience.tsx`, `app/engagement.ts`, `app/participation-admin.tsx` |
| Sponsor, commercial, and future views | `app/sponsor/page.tsx`, `app/sponsor-ui.tsx`, `app/sponsorship.ts`, `app/platform/page.tsx`, `app/platform-ui.tsx`, `app/future/page.tsx` |
| Presentation and verification | `app/presentation-plan.ts`, `app/presentation.tsx`, `tests/presentation.spec.ts`, `tests/stakeholder.spec.ts`, `tests/engagement.test.ts` |
| Documentation | `README.md`, `PRESENTER_GUIDE.md`, `docs/CGAMS_*.md` |

## Deployment

Run `npm ci`, `npm run lint`, `npm run build`, `npm run typecheck`, `npm test`, and `npm run e2e` using the existing Node and Chromium setup. Deploy from the existing Vercel project and production branch using its Next.js preset. Public V2 needs no environment variables or DNS changes. After the deployment is ready, select **Start Stakeholder Demo** and verify `/admin`, `/member`, `/sponsor`, `/platform`, and `/future` directly. The new release has not been verified on Vercel.

## Verification

The production build, lint, and TypeScript checks passed. All 10 unit tests and 10 Chromium end-to-end tests passed. The browser suite exercised the V2 journey, original Full and Quick presentations, invitation approval, Excel consolidation, inventory, governance, mobile activity registration, commercial campaign controls, and confirmed reset. All three shipped workbooks include the 17-entry district reference worksheet. The original WebP is served locally by the application. Public-demo browser checks cover the emblem and endorsement disclaimer.

## Limits

Sponsor commitments, invoices, and funding metrics are predefined fictional examples. Member notifications are in-app, campaign metrics are seeded aggregates, and demo roles provide no production access control. No personal or payment records are needed for a walkthrough. Presentation reset affects the same browser origin, not other devices.
