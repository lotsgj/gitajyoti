import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { catalogue, eventCard, origin, page, siteRoot } from './event-card.mjs';

const content = `<h1 class="sr-only">Gita Jyoti Events</h1>
    <div id="event-data" class="event-cards">
      ${catalogue.events.map(event => eventCard(event)).join('\n      ') || '<p>No events have been announced yet.</p>'}
    </div>
    <section id="upcoming-events" aria-labelledby="upcoming-title" hidden>
      <h2 id="upcoming-title">Upcoming events</h2><div class="event-cards"></div>
    </section>
    <section id="past-events" aria-labelledby="past-title" hidden>
      <h2 id="past-title">Past events</h2><div class="event-cards"></div>
    </section>`;
writeFileSync(resolve(process.argv[2] || siteRoot, 'events.html'), page({
  title: 'Gita Jyoti Events', description: 'Upcoming and past Gita Jyoti gatherings.',
  path: 'events.html', image: origin + '/assets/images/gitajyoti-social-preview.jpg', content,
}));
