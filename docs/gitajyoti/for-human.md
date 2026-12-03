# Gita Jyoti website — for humans

This repository contains the public `gitajyoti.org` website. It does not contain the installable MyGita application or either production API.

## What lives here

- `index.html`: public Gita Jyoti landing page.
- `mygita.html`: public MyGita overview and doorway to registration.
- `register.html`: Profile and invitation registration using the published Profile API client.
- `events.html` and `events/`: generated event listing and event editions.
- `privacy.html`: public privacy and analytics notice.
- `assets/` and `style/`: website-owned JavaScript, images, icons and styles.
- `dev-tools/`: announcement/event generation, browser regression checks and the verified GitHub Pages build.

The installable application at `mygita.gitajyoti.org` is developed in the separate `mygita-app` repository. The live `api.gitajyoti.org` and `dev.api.gitajyoti.org` services are developed in the separate `api-server` repository.

## Public flow

```text
Home → MyGita overview → Registration → mygita.gitajyoti.org
     └→ Events → Event edition → external registration when configured
```

`mygita.html` is an ordinary public website page. It is not the installable MyGita client. `register.html` calls the external Profile API through `assets/js/registration-repository.js` and the published `/v1/client.js` contract client.

## Local use

Serve the website over HTTP:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` for Home or `http://127.0.0.1:8000/mygita.html` for the MyGita overview.

For local handoff to a separately cloned MyGita app, start that app on its own port and run:

```sh
python3 dev-tools/scripts/serve-website.py --mygita-url http://127.0.0.1:4173/
```

## Verification

```sh
cd dev-tools
pnpm install --frozen-lockfile
pnpm run check
```

The check covers announcements, events, public registration and the whitelisted GitHub Pages artifact. Application and API checks belong to their respective repositories.

## Further reading

- [Current state](current-state.md)
- [Implementation checklist](implementation-checklist.md)
- [Architecture decisions](decisions/README.md)
- [Landing region](regions/landing/README.md)
- [MyGita website overview](regions/mygita/README.md)
