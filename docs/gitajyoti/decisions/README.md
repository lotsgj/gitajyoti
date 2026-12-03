# Architecture decision register

This register is the human-facing source for the decisions currently in force. Start here instead of inferring the current architecture from ADR numbers or reading every historical record.

## Effective decisions by area

| Decision area | Effective ADRs | Implementation | Relationship |
| --- | --- | --- | --- |
| Site vocabulary and boundaries | [ADR-0001](ADR-0001-gitajyoti-system-boundaries.md) | Implemented | — |
| MyGita's role | [ADR-0002](ADR-0002-mygita-as-orchestration-region.md) | Partial | Product launch and aggregated product progress remain future work. |
| Product documentation ownership | [ADR-0003](ADR-0003-learning-products-as-first-class-products.md) | Implemented | — |
| MyGita client architecture | [ADR-0004](ADR-0004-ui-repository-boundary.md), [ADR-0008](ADR-0008-mygita-feature-and-page-composition.md) | External repository | These decisions remain design history; implementation is owned by `mygita-app`. |
| MyGita client/server boundary | [ADR-0005](ADR-0005-openapi-client-server-contract.md), [ADR-0006](ADR-0006-runtime-validation-boundary.md) | External repositories | Application and API implementation are owned outside this website repository. |
| Product API boundaries | [ADR-0007](ADR-0007-product-specific-api-contracts.md) | Planned | Applied when the first product integration is designed. |
| MyGita server persistence | [ADR-0009](ADR-0009-server-persistence-boundary.md) | External repository | Persistence implementation is no longer owned by this website repository. |
| Identity account model | [ADR-0010](ADR-0010-account-profile-authenticator-separation.md) | External repositories | Application and API ownership moved out of this website repository. |
| Public Profile registration and invitations | [ADR-0013](ADR-0013-public-registration-page-and-invitations.md) | Partial | Shareable registration page and contract-client invitation flow exist; production API acceptance remains. No Account or enrolment is created. |
| Public Profile API client authority | [ADR-0014](ADR-0014-public-profile-api-client-authority.md) | Implemented | ADR-0014 refines ADR-0013: matching contract-1.1 production client/API is deployed; mock requires a reviewed rollback. |
| Repository ownership | [ADR-0015](ADR-0015-separate-application-and-api-repositories.md) | Implemented | Website, application and API now have separate implementation ownership. |

## ADR lifecycle register

| ADR | Lifecycle | Implementation | Supersedes | Superseded by |
| --- | --- | --- | --- | --- |
| [ADR-0001: Gita Jyoti system boundaries](ADR-0001-gitajyoti-system-boundaries.md) | Accepted | Implemented | — | — |
| [ADR-0002: MyGita as an orchestration region](ADR-0002-mygita-as-orchestration-region.md) | Accepted | Partial | — | — |
| [ADR-0003: Learning products as first-class products](ADR-0003-learning-products-as-first-class-products.md) | Accepted | Implemented | — | — |
| [ADR-0004: UI-to-repository boundary](ADR-0004-ui-repository-boundary.md) | Accepted | External repository | — | — |
| [ADR-0005: OpenAPI client/server contract](ADR-0005-openapi-client-server-contract.md) | Accepted | External repositories | — | — |
| [ADR-0006: Runtime validation boundary](ADR-0006-runtime-validation-boundary.md) | Accepted | External repositories | — | — |
| [ADR-0007: Product-specific API contracts](ADR-0007-product-specific-api-contracts.md) | Accepted | Planned | — | — |
| [ADR-0008: MyGita feature and page composition](ADR-0008-mygita-feature-and-page-composition.md) | Accepted | External repository | — | — |
| [ADR-0009: Server persistence boundary](ADR-0009-server-persistence-boundary.md) | Accepted | External repository | — | — |
| [ADR-0010: Separate Account, Profile, and Authenticator](ADR-0010-account-profile-authenticator-separation.md) | Accepted | External repositories | — | — |
| [ADR-0011: V1 interest registration beside MyGita](ADR-0011-v1-interest-registration.md) | Superseded | Superseded | — | ADR-0012 |
| [ADR-0012: Embedded public Profile registration](ADR-0012-embedded-public-profile-registration.md) | Superseded | Superseded | ADR-0011 | ADR-0013 |
| [ADR-0013: Public registration page with optional invitations](ADR-0013-public-registration-page-and-invitations.md) | Accepted | Partial | ADR-0012 | — |
| [ADR-0014: Public Profile API client authority](ADR-0014-public-profile-api-client-authority.md) | Accepted | Implemented | — | — |
| [ADR-0015: Separate application and API repository ownership](ADR-0015-separate-application-and-api-repositories.md) | Accepted | Implemented | — | — |

## How to read status

Lifecycle and implementation are separate:

- **Proposed** means the decision is under consideration.
- **Accepted** means the decision governs current and future work; it does not mean implementation is complete.
- **Superseded** means another ADR has replaced the decision. The replacement is named in both records and in this register.
- **Deprecated** means the decision should no longer guide new work and has no direct replacement.
- **Planned** means implementation has not started.
- **Partial** means some required behavior exists and the remaining work is identified in the ADR or implementation checklist.
- **Implemented** means the currently agreed scope is present and verified.
- **External repository/repositories** means the decision is retained for context here, while implementation and verification belong to another repository.

An ADR that adds detail without invalidating an earlier decision **refines** or **complements** it; it does not supersede it. ADR numbers indicate recording order, not precedence.

## Maintenance rule

Every ADR must state `Status`, `Implementation`, `Supersedes`, and `Superseded by`. When a decision changes, create a new ADR, update both ADRs' lifecycle metadata, and update both tables above. Do not silently rewrite the old decision.
