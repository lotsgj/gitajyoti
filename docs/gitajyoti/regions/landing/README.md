# Landing region

The Landing region is the public entry to the Gita Jyoti site. It explains the purpose, learning philosophy, lineage, and invitation, then routes visitors to the public `mygita.html` overview.

The implementation is the repository-root `index.html`, `style/`, and `assets/` content.

## Publishing events

Edit `events/events.json` for the summary used on the listing and the edition page. Each event needs a stable, lowercase hyphenated `id`, a `title` and a `summary`. The edition lives at `events/<id>/index.html`. Relative paths in the JSON start in that edition’s folder.

- Use `YYYY-MM-DD` for `startDate`, optional `endDate`, and optional `registration-closes-date`. Dates follow the catalogue’s `timeZone`. An undated edition uses null for its start date and appears after scheduled events.
- Registration stays open through its closing date. The event stays current through its own final day. A null deadline leaves registration without a date cutoff. Set `registerUrl` to a relative page or an absolute HTTPS link. Put the optional `registerQr` PNG in the edition folder. The edition displays the QR alongside the summary on desktop and below the registration button on mobile. The Register button shows the days remaining through the deadline.
- For competitions, edit `events/<id>/event-details.json`. Its `competitions` array holds entries with a title and summary, plus optional eligibility text and a guidelines URL. Set the optional `participation` field to `"individual"` or `"team"` to group the cards under Individual competitions or Team competitions. Each group follows JSON order. Empty groups are omitted, and competitions with an unconfirmed format appear last under Participation to be announced. Team competitions can specify `minTeamSize`, `maxTeamSize`, or both as positive integers. Equal limits specify an exact size. The minimum must be at most the maximum. Omit the participation field or use null while the format is unconfirmed. Use an empty array until competitions are announced.
- Set `guidelinesUrl` to a file in the edition folder or a public web URL. The **Guidelines** pill opens a dialog with a fitted image or an embedded document beneath the title. The header includes a link to the original URL even when the document host blocks embedding. Google Drive file-sharing links use the Drive preview viewer inside the dialog.
- Use the optional top-level `seoDescription` in `event-details.json` for the edition’s search and sharing description. It defaults to the catalogue summary. Event generation also writes `sitemap.xml` with one public folder URL per edition.
- From `dev-tools/`, run `pnpm run generate:events` after editing JSON. Open `events.html` directly from disk or over HTTP. Commit the JSON and regenerated pages together. The public build regenerates the pages independently.
- The generator emits all cards into the listing’s data section. The browser groups and sorts them, updates the Today label, and closes registration using the catalogue time zone. It checks on load, on return to the tab, and once per minute. With JavaScript disabled the static cards and deadline text remain readable. The registration form provider controls acceptance of submissions.
