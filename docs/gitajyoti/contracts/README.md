# Contracts

Contracts define boundaries between independently changing components.

- UI-to-repository interfaces for the installable application belong to the separate `mygita-app` repository.
- MyGita application and API contracts belong to the separate `mygita-app` and `api-server` repositories; no copy is retained here.
- [`public-profile-api.md`](public-profile-api.md) records the separately deployed public Profile and invitation contract used by `register.html`.
- Product-specific API ownership and runtime validation belong to the application and API repositories that implement those integrations.

API identities use dots in prose and diagrams. Contract directories use hyphens on the filesystem.
