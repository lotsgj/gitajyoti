import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { catalogue, escape, eventCard, eventLink, origin, page, registrationButton, siteRoot } from './event-card.mjs';

for (const event of catalogue.events) {
  const folder = 'events/' + event.id + '/';
  const details = JSON.parse(readFileSync(resolve(siteRoot, folder, 'event-details.json'), 'utf8'));
  const competitionIds = new Set();
  const cards = details.competitions.map(competition => {
    assert.ok(competition.title?.trim() && competition.summary?.trim(), 'Missing competition text in ' + event.id);
    assert.ok(competition.id?.trim(), 'Missing competition id for ' + competition.title + ' in ' + event.id);
    assert.match(competition.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid competition id: ' + competition.id);
    assert.ok(!competitionIds.has(competition.id), 'Duplicate competition id: ' + competition.id + ' in ' + event.id);
    competitionIds.add(competition.id);
    const { participation } = competition;
    assert.ok(participation == null || ['individual', 'team'].includes(participation),
      'Expected participation to be individual or team for ' + competition.title + ' in ' + event.id);
    const guidelines = competition.guidelinesUrl && eventLink(event, competition.guidelinesUrl, true);
    const { maxTeamSize, eligibility } = competition;
    if (maxTeamSize != null) {
      assert.ok(participation === 'team' && Number.isInteger(maxTeamSize) && maxTeamSize > 0,
        'Expected a positive maxTeamSize for a team competition: ' + competition.title);
    }
    const format = participation === 'team' ? 'Team' : 'Individual';
    const illustration = competition.illustration;
    if (illustration) {
      assert.ok(illustration.src?.trim() && typeof illustration.alt === 'string',
        'Expected illustration src and alt for ' + competition.title + ' in ' + event.id);
      for (const coordinate of ['focusX', 'focusY']) {
        if (illustration[coordinate] != null) assert.ok(Number.isFinite(illustration[coordinate]) && illustration[coordinate] >= 0 && illustration[coordinate] <= 100,
          'Expected ' + coordinate + ' between 0 and 100 for ' + competition.title + ' in ' + event.id);
      }
    }
    const focusX = illustration?.focusX ?? 50;
    const focusY = illustration?.focusY ?? 50;
    return `<article class="event-competition" id="${escape(competition.id)}">
      ${illustration ? `<figure class="competition-illustration"><img src="${escape(eventLink(event, illustration.src, true))}" alt="${escape(illustration.alt)}" loading="lazy" decoding="async" style="--competition-focus-x:${focusX}%;--competition-focus-y:${focusY}%"></figure>` : ''}
      <div class="competition-content"><h3>${escape(competition.title)}</h3>
      <p>${escape(competition.summary)}</p>
      ${participation || eligibility ? `<div class="competition-facts">
        ${participation ? `<span><span class="sr-only">Participation: </span>${format}${maxTeamSize ? ' · Up to ' + maxTeamSize + ' per team' : ''}</span>` : ''}
        ${eligibility ? `<span><span class="sr-only">Eligibility: </span>${escape(eligibility)}</span>` : ''}
      </div>` : ''}
      ${guidelines ? `<a class="event-link" data-guidelines href="${escape(guidelines)}" aria-haspopup="dialog">View guidelines →</a>` : ''}</div>
    </article>`;
  });
  let content = eventCard(event, true);
  if (cards.length) content += `\n    <section aria-labelledby="competitions-heading"><h2 id="competitions-heading">Competitions</h2><div class="event-competitions">${cards.join('\n')}</div></section>`;
  if (details.competitions.some(competition => competition.guidelinesUrl)) content += `
    <dialog class="guidelines-dialog" id="guidelines-dialog" aria-labelledby="guidelines-title">
      <form method="dialog"><button class="mygita-dialog-close" aria-label="Close guidelines" autofocus>×</button></form>
      <h2 id="guidelines-title"></h2>
      <p data-guidelines-summary></p>
      <a class="event-link" data-guidelines-tab target="_blank" rel="noopener noreferrer">Open guidelines in a new tab <span aria-hidden="true">↗</span></a>
      <div data-guidelines-preview></div>
    </dialog>`;
  const close = event['registration-closes-date'];
  const registerUrl = event.registerUrl && eventLink(event, event.registerUrl, true);
  const registerQr = event.registerQr && eventLink(event, event.registerQr, true);
  if (registerUrl && registerQr) content += `\n    <section class="event-closing-cta" aria-labelledby="closing-cta-title" data-registration-cta data-registration-closes-date="${escape(close || '')}">
      <div class="closing-cta-content" data-registration>
        <div class="closing-cta-actions">
          <a class="closing-cta-qr" href="${escape(registerUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Register for ${escape(event.title)}">
            <img class="event-qr" src="${escape(registerQr)}" alt="Registration QR code for ${escape(event.title)}" width="176" height="176">
            <span>Scan to register</span>
          </a>
          ${registrationButton(registerUrl, close, 'closing-cta-button')}
        </div>
        <div class="closing-cta-copy">
          <p class="closing-cta-eyebrow">Your Gita journey awaits</p>
          <h2 id="closing-cta-title">Ready to join the Gita Cosmo Cup?</h2>
          <p>Choose your competition and celebrate the timeless wisdom of the Bhagavad Gita.</p>
        </div>
      </div>
      ${close ? '<p class="closing-cta-closed" data-closed hidden>Registration closed.</p>' : ''}
    </section>`;
  const output = resolve(process.argv[2] || siteRoot, folder);
  mkdirSync(output, { recursive: true });
  writeFileSync(resolve(output, 'index.html'), page({
    title: event.title.replaceAll(' - ', ' — ') + ' — Gita Jyoti',
    description: details.seoDescription?.trim() || event.summary, path: folder,
    image: new URL(event.socialImage || event.cover || '/assets/images/gitajyoti-social-preview.jpg', origin + '/' + folder).href,
    detail: true, content,
  }));
}
