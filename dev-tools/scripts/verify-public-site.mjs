import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const outputRoot = resolve(siteRoot, 'dist', 'site');
for (const file of readdirSync(outputRoot, { recursive: true })) {
  assert.ok(!file.endsWith('.webmanifest') && file !== 'assets/js/site-manifest.js', 'Unexpected PWA asset: ' + file);
  if (file.endsWith('.html')) {
    const source = readFileSync(join(outputRoot, file), 'utf8');
    assert.doesNotMatch(source, /<link\b[^>]*\brel\s*=\s*["']?manifest\b|site-manifest\.js/i, 'Public page advertises app installation: ' + file);
  }
}
const mode = process.env.REGISTRATION_DEPLOY_MODE || 'mock';
for (const relative of ['index.html', 'mygita.html', 'register.html', 'privacy.html', 'sitemap.xml', 'robots.txt', 'CNAME', 'assets/js/register-page.js', 'assets/js/registration-repository.js']) {
  assert.ok(existsSync(join(outputRoot, relative)), `Missing built file: ${relative}`);
}
const sitemap = readFileSync(join(outputRoot, 'sitemap.xml'), 'utf8');
const origin = 'https://gitajyoti.org';
const catalogue = JSON.parse(readFileSync(join(outputRoot, 'events/events.json'), 'utf8'));
const rootPages = readdirSync(outputRoot).filter(name => name.endsWith('.html'));
const expectedUrls = [
  ...rootPages.map(name => origin + '/' + (name === 'index.html' ? '' : name)),
  ...catalogue.events.map(event => origin + '/events/' + event.id + '/'),
];
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(sitemapUrls.sort(), expectedUrls.sort(), 'Unexpected sitemap URLs.');
const titles = new Set();
const descriptions = new Set();
for (const url of sitemapUrls) {
  const path = new URL(url).pathname;
  const file = path.endsWith('/') ? path + 'index.html' : path;
  const head = readFileSync(join(outputRoot, file), 'utf8').split('</head>')[0];
  function singleValue(pattern) {
    const matches = [...head.matchAll(pattern)];
    assert.equal(matches.length, 1, 'Expected one ' + pattern + ' on ' + url);
    const value = matches[0][1].trim();
    assert.ok(value, 'Empty metadata on ' + url);
    return value;
  }
  assert.equal(singleValue(/<link rel="canonical" href="([^"]*)"/g), url);
  assert.equal(singleValue(/<meta property="og:url" content="([^"]*)"/g), url);
  const title = singleValue(/<title>([^<]*)<\/title>/g);
  const description = singleValue(/<meta name="description" content="([^"]*)"/g);
  assert.ok(!titles.has(title), 'Duplicate title on ' + url);
  assert.ok(!descriptions.has(description), 'Duplicate description on ' + url);
  titles.add(title);
  descriptions.add(description);
}
const robots = readFileSync(join(outputRoot, 'robots.txt'), 'utf8');
assert.match(robots, /^Sitemap: https:\/\/gitajyoti\.org\/sitemap\.xml$/m, 'robots.txt must advertise the sitemap.');
const html = readFileSync(join(outputRoot, 'register.html'), 'utf8');
for (const path of ['events.html', 'assets/js/events.js']) {
  assert.ok(existsSync(join(outputRoot, path)), 'Missing event asset: ' + path);
}
new Intl.DateTimeFormat('en', { timeZone: catalogue.timeZone });
const ids = new Set();
for (const event of catalogue.events) {
  assert.match(event.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(!ids.has(event.id), 'Duplicate event ID: ' + event.id);
  ids.add(event.id);
  assert.ok(event.title?.trim() && event.summary?.trim(), 'Missing event card text: ' + event.id);
  const folder = join(outputRoot, 'events', event.id);
  assert.ok(existsSync(join(folder, 'index.html')), 'Missing event page: ' + event.id);
  if (event.cover) assert.ok(existsSync(join(folder, event.cover)), 'Missing cover for ' + event.id);
  for (const date of [event.startDate, event.endDate].filter(value => value != null)) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(date + 'T00:00:00Z').toISOString().slice(0, 10), date, 'Invalid date: ' + event.id);
  }
  if (event.endDate) assert.ok(event.startDate && event.endDate >= event.startDate, 'Invalid event date range: ' + event.id);
  if (event.startTime) assert.match(event.startTime, /^([01]\d|2[0-3]):[0-5]\d$/);
}
assert.match(html, /<a\b[^>]*\bid="continue-to-mygita"[^>]*\bhref="https:\/\/mygita\.gitajyoti\.org\/"/, 'Built registration must point to the public MyGita app.');
const invitationComponent = 'assets/js/mygita-invite-handler/v2/index.js';
assert.ok(existsSync(join(outputRoot, invitationComponent)), 'Missing public invitation component.');
assert.ok(html.includes(`src="${invitationComponent}"`), 'Registration must load the versioned invitation component.');
const socialPreview = 'https://gitajyoti.org/assets/images/gitajyoti-social-preview.jpg';
for (const page of ['index.html', 'mygita.html', 'register.html']) {
  const pageHtml = readFileSync(join(outputRoot, page), 'utf8');
  assert.ok(pageHtml.includes(`property="og:image" content="${socialPreview}"`), `${page} is missing the shared Open Graph preview.`);
  assert.ok(pageHtml.includes(`name="twitter:image" content="${socialPreview}"`), `${page} is missing the shared Twitter preview.`);
}
assert.ok(html.includes(`data-registration-mode="${mode}"`), `Expected registration mode ${mode}.`);
if (mode === 'live') {
  assert.ok(html.includes('https://api.gitajyoti.org/v1/client.js'), 'Production client URL is absent.');
  assert.ok(html.includes('data-registration-api-base-url="https://api.gitajyoti.org"'), 'Production API base URL is absent.');
  assert.ok(!html.includes('data-registration-dev-'), 'Local development registration settings leaked into the live public artifact.');
  assert.ok(!html.includes('dev.api.gitajyoti.org'), 'Development API URL leaked into the live public artifact.');
} else {
  assert.ok(html.includes('https://dev.api.gitajyoti.org/v1/client.js'), 'The contract-1.1 mock client URL is absent.');
  assert.ok(html.includes('data-registration-api-base-url="https://dev.api.gitajyoti.org"'), 'The mock client API base URL is absent.');
}
assert.ok(!existsSync(join(outputRoot, 'register')), 'Obsolete Apps Script registration was published.');
assert.ok(!existsSync(join(outputRoot, 'mygita')), 'Obsolete embedded MyGita client was published.');
assert.ok(!existsSync(join(outputRoot, 'assets', 'js', 'invitation-repository.js')), 'Obsolete invitation fixture repository was published.');
assert.ok(!existsSync(join(outputRoot, 'dev-tools')), 'Development tools were published.');
console.log(`Verified public site artifact in ${mode} registration mode.`);
