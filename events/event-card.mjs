import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const siteRoot = fileURLToPath(new URL('../', import.meta.url));
export const origin = 'https://gitajyoti.org';
const template = readFileSync(new URL('./event-page.template.html', import.meta.url), 'utf8');
export const catalogue = JSON.parse(readFileSync(new URL('./events.json', import.meta.url), 'utf8'));
assert.ok(catalogue.timeZone, 'Set the catalogue timeZone.');
new Intl.DateTimeFormat('en', { timeZone: catalogue.timeZone });
const ids = new Set();
for (const event of catalogue.events) {
  assert.match(event.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(!ids.has(event.id), 'Duplicate event: ' + event.id);
  ids.add(event.id);
  assert.ok(event.title?.trim() && event.summary?.trim(), 'Missing event title or summary: ' + event.id);
  for (const date of [event.startDate, event.endDate, event['registration-closes-date']]) {
    if (date == null) continue;
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(date + 'T00:00:00Z').toISOString().slice(0, 10), date, 'Invalid date for ' + event.id);
  }
  if (event.endDate) assert.ok(event.startDate && event.startDate <= event.endDate, 'Invalid end date: ' + event.id);
  if (event.startTime) assert.match(event.startTime, /^([01]\d|2[0-3]):[0-5]\d$/);
  if (event.registerQr) assert.match(event.registerQr, /^[\w .-]+\.png$/i, 'Use a PNG filename in the edition folder.');
  if (event.coverFocusY != null) assert.ok(Number.isInteger(event.coverFocusY) && event.coverFocusY >= 0 && event.coverFocusY <= 100, 'coverFocusY must be an integer from 0 to 100.');
  if (event.socialImage) {
    assert.match(event.socialImage, /^[\w .-]+\.(?:jpe?g|png|webp)$/i, 'Use a supported social image filename in the edition folder.');
    eventLink(event, event.socialImage, true);
  }
}

export function escape(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// Relative links start at the edition and are rebased for the listing and file previews.
export function eventLink(event, value, detail) {
  const base = '/events/' + event.id + '/';
  const url = new URL(value, origin + base);
  assert.ok(['https:', 'http:'].includes(url.protocol), 'Unsupported link for ' + event.id);
  if (/^(https?:)?\/\//i.test(value) || url.origin !== origin) return url.href;
  const pathname = decodeURIComponent(url.pathname);
  const target = resolve(siteRoot, '.' + pathname);
  assert.ok(!relative(siteRoot, target).startsWith('..'), 'Path outside site: ' + pathname);
  assert.ok(statSync(target).isFile() || statSync(resolve(target, 'index.html')).isFile(), 'Missing local link: ' + pathname);
  return (detail ? '../../' : '') + url.pathname.slice(1) + url.search + url.hash;
}

const dates = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
export const dateLabel = value => dates.format(new Date(value + 'T00:00:00Z'));
const compactDates = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' });
export const compactDateLabel = value => compactDates.format(new Date(value + 'T00:00:00Z')).replaceAll(' ', '-');

export function registrationButton(url, close, extraClass = '') {
  if (!url) return '';
  const countdown = close ? `<span data-countdown data-countdown-mode="button">Closes ${dateLabel(close)}</span>` : '';
  const closingDate = close ? `<small>Closes on ${compactDateLabel(close)}</small>` : '';
  return `<a class="btn event-register${extraClass ? ' ' + escape(extraClass) : ''}" data-registration href="${escape(url)}" target="_blank" rel="noopener noreferrer"><span class="event-register-primary">Register Now.${countdown ? ' ' + countdown : ''}</span>${closingDate}</a>`;
}

export function eventCard(event, detail = false) {
  const path = 'events/' + event.id + '/index.html';
  const close = event['registration-closes-date'];
  let date = event.startDate ? dateLabel(event.startDate) : 'Date to be announced';
  if (event.endDate && event.endDate !== event.startDate) date += ' – ' + dateLabel(event.endDate);
  const meta = [date, event.startTime && event.startTime + ' (' + catalogue.timeZone + ')', event.venue].filter(Boolean);
  const url = event.registerUrl && eventLink(event, event.registerUrl, detail);
  const qr = detail && event.registerQr && eventLink(event, event.registerQr, true);
  const title = escape(event.title);
  const titleParts = event.title.split(' - ');
  const detailTitle = titleParts.map(escape).join('<br>');
  const register = registrationButton(url, close);
  const qrImage = qr ? `<img class="event-qr" src="${escape(qr)}" alt="Registration QR code for ${title}" width="144" height="144">` : '';
  const closed = close ? '<span class="event-meta" data-closed hidden>Registration closed.</span>' : '';
  return `<article class="event-card" data-start-date="${event.startDate || ''}" data-end-date="${event.endDate || ''}" data-registration-closes-date="${close || ''}">
    ${event.cover ? `<div class="event-art"><img class="event-cover" src="${escape(eventLink(event, event.cover, detail))}" alt=""${event.coverFocusY == null ? '' : ` style="--event-cover-y:${event.coverFocusY}%"`}></div>` : ''}
    <div class="event-copy">
      ${detail ? `<h1>${detailTitle}</h1>` : `<h3><a href="${path}">${title}</a></h3>`}
      <p class="event-meta"><span data-today hidden>Today · </span>${escape(meta.join(' · '))}</p>
      <p>${escape(event.summary)}</p>
      <div class="event-actions">
        ${detail ? '' : `<a class="btn event-view" href="${path}">View event</a>`}
        ${qr ? '' : register}
        ${closed}
      </div>
    </div>
    ${qr ? `<div class="event-registration-panel" data-registration>
      <figure>${url ? `<a class="event-qr-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer" aria-label="Register for ${title}">${qrImage}</a>` : qrImage}<figcaption>Scan to register</figcaption></figure>
      ${register}
    </div>` : ''}
  </article>`;
}

export function page({ title, description, path, image, detail = false, content }) {
  const values = {
    title, description, path: origin + '/' + path, image, prefix: detail ? '../../' : '',
    timeZone: catalogue.timeZone, navLabel: detail ? 'All events' : 'Events',
  };
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (key === 'content') return content;
    if (key === 'current') return detail ? '' : ' aria-current="page"';
    return escape(values[key]);
  }).replace(/^[ \t]+$/gm, '');
}
