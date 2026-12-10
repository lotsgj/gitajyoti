import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { catalogue, escape, eventCard, eventLink, origin, page, registrationButton, siteRoot } from './event-card.mjs';

for (const event of catalogue.events) {
  const folder = 'events/' + event.id + '/';
  const details = JSON.parse(readFileSync(resolve(siteRoot, folder, 'event-details.json'), 'utf8'));
  const competitionIds = new Set();
  const groups = { individual: [], team: [], unconfirmed: [] };
  for (const competition of details.competitions) {
    assert.ok(competition.title?.trim() && competition.summary?.trim(), 'Missing competition text in ' + event.id);
    assert.ok(competition.id?.trim(), 'Missing competition id for ' + competition.title + ' in ' + event.id);
    assert.match(competition.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid competition id: ' + competition.id);
    assert.ok(!competitionIds.has(competition.id), 'Duplicate competition id: ' + competition.id + ' in ' + event.id);
    competitionIds.add(competition.id);
    const { participation } = competition;
    assert.ok(participation == null || ['individual', 'team'].includes(participation),
      'Expected participation to be individual or team for ' + competition.title + ' in ' + event.id);
    const guidelines = competition.guidelinesUrl && eventLink(event, competition.guidelinesUrl, true);
    const { minTeamSize, maxTeamSize, eligibility } = competition;
    for (const [field, size] of Object.entries({ minTeamSize, maxTeamSize })) {
      if (size == null) continue;
      assert.ok(participation === 'team' && Number.isInteger(size) && size > 0,
        'Expected a positive ' + field + ' for a team competition: ' + competition.title);
    }
    let teamSize = '';
    if (minTeamSize != null && maxTeamSize != null) {
      assert.ok(minTeamSize <= maxTeamSize, 'minTeamSize exceeds maxTeamSize: ' + competition.title);
      const size = minTeamSize === maxTeamSize ? 'Exactly ' + minTeamSize : minTeamSize + '–' + maxTeamSize;
      teamSize = size + ' per team';
    } else if (minTeamSize != null) {
      teamSize = 'At least ' + minTeamSize + ' per team';
    } else if (maxTeamSize != null) {
      teamSize = 'Up to ' + maxTeamSize + ' per team';
    }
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
    const card = `<article class="event-competition" id="${escape(competition.id)}">
      ${illustration ? `<figure class="competition-illustration"><img src="${escape(eventLink(event, illustration.src, true))}" alt="${escape(illustration.alt)}" loading="lazy" decoding="async" style="--competition-focus-x:${focusX}%;--competition-focus-y:${focusY}%"></figure>` : ''}
      <div class="competition-content"><h4 class="competition-title">${escape(competition.title)}</h4>
      <p>${escape(competition.summary)}</p>
      ${teamSize || eligibility || guidelines ? `<div class="competition-footer">
        ${teamSize || eligibility ? `<dl class="competition-facts">
          ${teamSize ? `<div><dt>Team size</dt><dd>${teamSize}</dd></div>` : ''}
          ${eligibility ? `<div><dt>Eligibility</dt><dd>${escape(eligibility)}</dd></div>` : ''}
        </dl>` : ''}
        ${guidelines ? `<a class="guidelines-pill" data-guidelines href="${escape(guidelines)}" aria-haspopup="dialog" aria-label="Open ${escape(competition.title)} guidelines dialog">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="M5 13H2.5V2.5H14V5"/><rect x="6" y="6" width="11.5" height="11.5" rx="1.5"/></svg>
          Guidelines</a>` : ''}
      </div>` : ''}</div>
    </article>`;
    groups[participation ?? 'unconfirmed'].push(card);
  }
  let content = eventCard(event, true);
  if (details.competitions.length) {
    const headings = { individual: 'Individual competitions', team: 'Team competitions', unconfirmed: 'Participation to be announced' };
    const sections = Object.entries(headings).filter(([key]) => groups[key].length).map(([key, heading]) => `
      <section class="competition-group" aria-labelledby="competitions_${key}">
        <h3 id="competitions_${key}">${heading}</h3>
        <div class="event-competitions">${groups[key].join('\n')}</div>
      </section>`);
    content += `\n    <section aria-labelledby="competitions-heading"><h2 id="competitions-heading">Competitions</h2>${sections.join('')}</section>`;
  }
  if (details.competitions.some(competition => competition.guidelinesUrl)) content += `
    <dialog class="guidelines-dialog" id="guidelines-dialog" aria-labelledby="guidelines-title">
      <header class="guidelines-header">
        <h2 id="guidelines-title"></h2>
        <a data-guidelines-tab target="_blank" rel="noopener noreferrer" aria-label="Open guidelines in a new tab" title="Open guidelines in a new tab">↗</a>
        <form method="dialog"><button aria-label="Close guidelines" title="Close guidelines" autofocus>×</button></form>
      </header>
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
