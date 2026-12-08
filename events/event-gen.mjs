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
const outputRoot = process.argv[2] || siteRoot;
writeFileSync(resolve(outputRoot, 'events.html'), page({
  title: 'Bhagavad Gita Events and Competitions — Gita Jyoti',
  description: 'Explore upcoming and past Bhagavad Gita events and competitions from Gita Jyoti, with event dates, participation details and registration links.',
  path: 'events.html', image: origin + '/assets/images/gitajyoti-social-preview.jpg', content,
}));

const paths = ['/', '/mygita.html', '/events.html', '/register.html', '/privacy.html',
  ...catalogue.events.map(event => '/events/' + event.id + '/'),
];
const entries = paths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n');
writeFileSync(resolve(outputRoot, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
