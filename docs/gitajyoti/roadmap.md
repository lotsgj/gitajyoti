# Website roadmap

This roadmap covers only the public `gitajyoti.org` website. MyGita application and API delivery are tracked in the separate `mygita-app` and `api-server` repositories.

## Completed foundation

- Responsive public landing, MyGita overview, registration, privacy and event pages.
- Data-driven event editions, competition details, registration deadlines, QR codes and social metadata.
- Generated, expiring sticky announcements on Home and the MyGita overview.
- Published Profile and invitation API integration through a website-owned repository boundary.
- Consent-gated production analytics, sitemap and robots policy.
- Whitelisted GitHub Pages artifact with browser regression verification.
- Removal of the former embedded MyGita client and local mock API following ADR-0015.

## Current website priorities

- Approve privacy, retention, child-data and Profile-to-application handoff policies.
- Add visual-regression coverage for key responsive breakpoints.
- Keep announcements, events, social metadata and registration behavior covered by build checks.
- Keep API contract ownership in the repositories that implement those APIs.

## External product work

The following are intentionally outside this repository:

- MyGita authentication, Account and Journey screens.
- API persistence, sessions, authorization and production hosting.
- Product launch, enrolment provisioning and progress synchronization.
- Learning-product curricula and application implementation.
