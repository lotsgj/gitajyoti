# ADR-0015: Separate application and API repository ownership

- Status: Accepted
- Implementation: Implemented
- Supersedes: None
- Superseded by: None
- Date: 2026-12-03

## Context

The public website, installable MyGita application and production API have independent deployment lifecycles. Keeping an older application client and Flask mock server inside the GitHub Pages repository duplicated ownership and caused website checks to validate software that was not deployed with the website.

## Decision

The `gitajyoti` website repository owns only the public pages, registration integration, events, shared public assets and GitHub Pages build. The installable application is owned by `mygita-app`; the production Profile API is owned by `api-server`.

Remove the embedded `mygita/` client and `mygita-server/` mock API from this repository, along with their dedicated build, test and deployment checks. Preserve `mygita.html`, `register.html` and their website-owned assets. Historical architecture documents may remain for decision context, but API contracts belong to the external repositories that implement them and should not be duplicated here.

## Consequences

- GitHub Pages checks cover only software deployed from this repository.
- Application and API verification occur in their owning repositories.
- Local cross-application testing requires a separate `mygita-app` checkout.
- The public registration flow continues to use the published API client and does not depend on removed local code.
