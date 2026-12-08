# Current state

Last reviewed: 2026-12-08

## Public website

- The responsive landing page explains Gita Jyoti and links to Events and the public MyGita overview.
- `mygita.html` presents complementary learning approaches and four illustrated Experiences.
- `register.html` provides shareable Profile registration with optional invitation-code lookup, review and success states.
- Registration uses the published client served by `api.gitajyoti.org` or `dev.api.gitajyoti.org`; no API implementation is hosted in this repository.
- Successful registration hands the Profile ID to the separately hosted application at `mygita.gitajyoti.org`.
- Events are generated from `events/events.json`; each edition can include competition details, registration deadline, external button and QR code.
- Home and the MyGita overview share a generated sticky announcement sourced from `announcement.json`, including start and expiry handling.
- Event generation builds the sitemap from the permanent pages and event catalogue. Each listed page declares its public canonical and sharing URL.
- Public pages share optimized images, social metadata, website icons, privacy links and consent-gated analytics.

## Repository boundaries

- This repository owns the static public website and its GitHub Pages build.
- The installable MyGita application is owned by the separate `mygita-app` repository.
- The live Profile API is owned by the separate `api-server` repository and deployed as a Cloudflare Worker.
- Historical embedded-client API contracts have been removed; authoritative contracts belong to the owning application and API repositories.

## Verification and deployment

- `pnpm run check` from `dev-tools/` verifies announcement freshness, event rendering, public Profile registration and the public artifact.
- GitHub Actions installs the pinned Node development tools, runs the website checks, builds the whitelisted artifact and deploys it to GitHub Pages.
- The artifact contains only the public pages, generated event editions, public assets, sitemap, robots file and custom-domain configuration.
