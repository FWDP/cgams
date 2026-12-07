# CGAMS

The Coast Guard Auxiliary Management System is an FWDP concept demonstration. It presents membership, organization, and administrative workflows using 5,000 fictional members and 17 stakeholder-listed districts.

CGAMS Concept Demonstration — Developed by FWDP. Not an official PCG/PCGA production system.

## Run locally

Use Node.js 22 LTS or newer.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000` for the landing page, `/admin` for the management portal, or `/member` for the mobile member app. The stack is Next.js App Router, React, TypeScript, CSS, Lucide, ExcelJS, and versioned browser local storage.

```sh
npm run lint
npm run build
npm run typecheck
npm test
npx playwright install chromium
npm run e2e
```

Set `CGAMS_CHROMIUM` to an installed Chromium executable when using a system browser. The end-to-end suite starts the production build on port 3100.

## Demonstrate the workflows

- Start a guided scenario from the landing page or **Help & tutorials**. The five scenarios cover membership, roster consolidation, organization, resources, and leadership.
- Pick a simulated persona, including applicant, member, division, squadron, district, national administration, reviewing or approving officer, training, DRG/QRT, or inventory administration.
- Use invitation `DEMO-2026` for a fresh application. `DEMO-REVIEW` starts in the submitted review queue. A squadron administrator can also create a new invitation.
- For roster import, use [sample-roster.xlsx](public/sample-roster.xlsx). In the district persona, choose **Consolidation**, upload the workbook, preview mapped rows, then submit. Switch to national administration to accept and consolidate. [sample-roster-review.xlsx](public/sample-roster-review.xlsx) contains a matching member and an invalid email for testing.
- Use **Reset demo data** on the landing page or under **Help & tutorials** to restore the original dataset. Administrative and mobile activity is shared in the same browser profile. Use synthetic records only.

See the [demo guide](docs/DEMO_GUIDE.md), [implementation status](docs/IMPLEMENTATION_STATUS.md), [limitations](docs/ASSUMPTIONS_AND_LIMITATIONS.md), and [production requirements](docs/PRODUCTION_REQUIREMENTS.md).

## Deploy to Vercel

1. Push the project to an authorized GitHub repository and import it into Vercel.
2. Set the project root to the repository root, choose the Next.js framework preset and Node.js 22 or 24, then deploy. The default build command is `npm run build`. The demo requires no environment variables.
3. Check direct navigation to `/`, `/admin`, `/member`, and `/manifest.webmanifest` on the deployment URL.
4. In Vercel **Settings → Domains**, add `cgams.fwdp.org`. An authorized DNS administrator can apply the exact record shown by Vercel and verify HTTPS.

Browser data is local to each origin and profile. The demo uses simulated permissions and a provisional review sequence. Supporting governance and resource modules are simplified.

For V2, start with the [stakeholder walkthrough](docs/CGAMS_DEMO_PRESENTATION_GUIDE.md). See the [V2 changelog and deployment instructions](docs/CGAMS_V2_CHANGELOG.md), [branding references](docs/CGAMS_BRANDING_REFERENCES.md), and [production roadmap](docs/CGAMS_PRODUCTION_ROADMAP.md).
