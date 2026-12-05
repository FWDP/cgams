# Working in CGAMS

Use the existing checkout. Run npm commands from the repository root. Workflows share the versioned synthetic state in app/store.ts. Membership and consolidation rules live in app/model.ts.

Keep all data fictional. Use example.com addresses and simulated identifiers, approvals, orders, and credentials. Do not add real member data or secrets.

Run lint, production build, type checking, unit tests, and the Playwright suite when changing workflow behavior. Update implementation status and the demo guide when user-facing workflow steps change.
