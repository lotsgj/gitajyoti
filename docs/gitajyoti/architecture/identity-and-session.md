# Identity and session

> Target architecture only. The website does not implement or issue MyGita credentials or sessions. Current implementation authority belongs to `mygita-app` and `api-server`.

MyGita is the identity and journey anchor for the site. Product applications should not receive long-lived MyGita credentials or independently interpret MyGita sessions.

The intended launch flow is:

```text
Browser → mygita.api → product API → short-lived signed launch result → browser redirect
```

Production choices for OTP delivery, identity provider, token renewal, revocation, guardian relationships, and child accounts must be decided and documented in the owning application and API repositories. The fixed OTP and development JWT mentioned in older documents belonged to the removed local prototype and are not website capabilities.
