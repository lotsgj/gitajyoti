# Website implementation checklist

This checklist tracks only work owned by the public Gita Jyoti website repository. MyGita application, Account/Journey behavior and API-server work are tracked in their separate repositories.

## Repository boundary

- [x] Keep public pages, styles, website scripts and static assets in this repository.
- [x] Move the installable MyGita client to the separate `mygita-app` repository.
- [x] Move API implementation and persistence to the separate `api-server` repository.
- [x] Remove embedded `mygita/`, `mygita-server/` and their dedicated build/test scripts.
- [x] Remove the obsolete embedded-client OpenAPI contract; authoritative contracts belong to the owning repositories.

## Public pages

- [x] Publish responsive Home, MyGita overview, registration and privacy pages.
- [x] Route the Home MyGita CTA to the public overview.
- [x] Hand successful Profile registration to the separately hosted MyGita application.
- [x] Publish shared website icons, social metadata and privacy links.
- [x] Generate the public sitemap with each event edition and advertise it in `robots.txt`. Verify page titles, descriptions, canonical URLs and sharing URLs in the production artifact.

## Registration and invitations

- [x] Keep registration page composition separate from API access.
- [x] Use the published Profile API browser client through `registration-repository.js`.
- [x] Support direct registration, invitation lookup, review and success states.
- [x] Verify the exact submitted fields, duplicate handling and Profile handoff in browser regression tests.
- [x] Keep development and production API selection explicit in the artifact build.
- [ ] Approve privacy, retention, child-data handling and the security model for Profile handoff.

## Events and announcements

- [x] Generate the event index from `events/events.json`.
- [x] Support event editions, competition details, registration deadlines, external registration and QR codes.
- [x] Verify event data and generated-page behavior.
- [x] Generate a sticky, expiring announcement from `announcement.json` for Home and the MyGita overview.
- [x] Verify announcement freshness during the website check.

## Build and deployment

- [x] Build a whitelisted static artifact under `dist/site`.
- [x] Exclude source tools, historical contracts and external application/server code from the artifact.
- [x] Deploy only `dist/site` through GitHub Pages.
- [x] Run announcement, event, registration and artifact checks in CI.
- [x] Keep `dist/` generated and ignored; never edit or commit it.

## Quality and operations

- [x] Add rendered-browser and accessibility regression checks for public registration.
- [x] Gate production analytics on consent and approved production domains.
- [ ] Add visual-regression coverage for key desktop, tablet and mobile breakpoints.
- [ ] Document operational ownership and rollback procedures for each external API dependency.
