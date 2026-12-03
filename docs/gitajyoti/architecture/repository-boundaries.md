# Repository boundaries

> Historical application architecture. The embedded client, fixture providers, generated validators and API providers described below were removed from this repository under [ADR-0015](../decisions/ADR-0015-separate-application-and-api-repositories.md). Current application boundaries must be maintained in `mygita-app`.

```text
UI → feature repository → fixture provider
                        └→ API provider → API adapter → mygita.api
```

UI code works only through feature repositories. It does not import fixtures, construct URLs, inspect HTTP status codes, or manage access tokens.

UI-to-repository contracts receive design-time checking. Runtime validation is not duplicated at this trusted internal boundary. API responses are runtime-validated in API adapters before repositories expose normalized domain data.

In the former prototype, fixture providers were the browser default and `?provider=api` selected API providers for verification. Generated validators lived under the client contract layer. None of those mechanisms is part of the current website build.

The historical repositories aligned with three domain features: Identity, Experience, and Journey.

- Identity owns authentication, session, learner identity, profile, roles, and identity-level authorization information.
- Experience owns the catalogue, experience details, batches, availability, and product association.
- Journey owns enrolment, participation, learner activity state, progress, completion, and product launch state.

Reusable activity definitions belong to Experience or the associated product; learner-specific activity state belongs to Journey. Resource-specific authorization remains with the feature that owns the resource.

The former route-level pages lived outside feature directories and composed features through public entry points. See the historical [ADR-0008](../decisions/ADR-0008-mygita-feature-and-page-composition.md).
