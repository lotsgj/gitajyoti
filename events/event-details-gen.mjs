import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { catalogue, escape, eventCard, eventLink, origin, page, siteRoot } from './event-card.mjs';

for (const event of catalogue.events) {
  const folder = 'events/' + event.id + '/';
  const details = JSON.parse(readFileSync(resolve(siteRoot, folder, 'event-details.json'), 'utf8'));
  const cards = details.competitions.map(competition => {
    assert.ok(competition.title?.trim() && competition.summary?.trim(), 'Missing competition text in ' + event.id);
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
    return `<article class="event-competition"><h3>${escape(competition.title)}</h3>
      <p>${escape(competition.summary)}</p>
      ${participation || eligibility ? `<div class="competition-facts">
        ${participation ? `<span><span class="sr-only">Participation: </span>${format}${maxTeamSize ? ' · Up to ' + maxTeamSize + ' per team' : ''}</span>` : ''}
        ${eligibility ? `<span><span class="sr-only">Eligibility: </span>${escape(eligibility)}</span>` : ''}
      </div>` : ''}
      ${guidelines ? `<a class="event-link" href="${escape(guidelines)}">View guidelines →</a>` : ''}
    </article>`;
  });
  let content = eventCard(event, true);
  if (cards.length) content += `\n    <section aria-labelledby="competitions-heading"><h2 id="competitions-heading">Competitions</h2><div class="event-competitions">${cards.join('\n')}</div></section>`;
  const output = resolve(process.argv[2] || siteRoot, folder);
  mkdirSync(output, { recursive: true });
  writeFileSync(resolve(output, 'index.html'), page({
    title: event.title + ' — Gita Jyoti', description: event.summary, path: folder + 'index.html',
    image: new URL(event.socialImage || event.cover || '/assets/images/gitajyoti-social-preview.jpg', origin + '/' + folder).href,
    detail: true, content,
  }));
}
