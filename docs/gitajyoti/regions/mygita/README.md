# MyGita website overview

The repository-root `mygita.html` is the public illustrated overview for MyGita. It introduces learning approaches and Experiences, links to the shareable `register.html` flow, and hands successful visitors to the separately hosted application at `mygita.gitajyoti.org`.

The installable MyGita application is owned by the separate `mygita-app` repository. Its source, application architecture, authentication, Journey behavior and deployment documentation do not live in this website repository.

The public Profile and invitation API is owned by the separate `api-server` repository. This website consumes its published browser client through `assets/js/registration-repository.js` and `assets/js/mygita-invite-handler/`.
