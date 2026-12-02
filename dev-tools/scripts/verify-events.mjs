import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const site = fileURLToPath(new URL('../..', import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'gj-event-test-'));
const events = join(root, 'events');
let browser;
try {
  mkdirSync(events);
  for (const file of ['event-card.mjs', 'event-gen.mjs', 'event-details-gen.mjs', 'event-page.template.html']) {
    cpSync(join(site, 'events', file), join(events, file));
  }
  const editions = [
    { id: 'undated', startDate: null, registerUrl: 'https://forms.gle/example' },
    { id: 'gathering', startDate: '2026-12-04', endDate: '2026-12-05', 'registration-closes-date': '2026-12-02', registerUrl: 'form.html', registerQr: 'qr.png' },
    { id: 'previous', startDate: '2026-12-01' },
  ].map(event => ({ title: event.id, summary: 'Example gathering', ...event }));
  for (const event of editions) {
    const dir = join(events, event.id);
    mkdirSync(dir);
    const competitions = event.registerQr ? [
      { title: 'Chanting', summary: 'Recite a shloka.', participation: 'individual' },
      { title: 'Quiz', summary: 'Answer questions together.', participation: 'team' },
      { title: 'Storytelling', summary: 'Share a story.' },
    ] : [];
    writeFileSync(join(dir, 'event-details.json'), JSON.stringify({ competitions }));
  }
  const dir = join(events, 'gathering');
  writeFileSync(join(dir, 'form.html'), '<title>Test form</title>');
  cpSync(join(site, 'assets/icons/favicon-32x32.png'), join(dir, 'qr.png'));
  writeFileSync(join(events, 'events.json'), JSON.stringify({ timeZone: 'Asia/Kolkata', events: editions }));
  for (const file of ['assets/js/events.js', 'style/site.css']) cpSync(join(site, file), join(root, file));
  for (const script of ['event-gen.mjs', 'event-details-gen.mjs']) execFileSync(process.execPath, [join(events, script)]);
  const listing = join(root, 'events.html');
  assert.match(readFileSync(listing, 'utf8'), /id="event-data"[^]*data-registration-closes-date="2026-12-02"/);
  const executablePath = [process.env.MYGITA_TEST_CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].filter(Boolean).find(existsSync);
  assert.ok(executablePath, 'Set MYGITA_TEST_CHROME to the Chrome executable.');
  browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ timezoneId: 'America/Los_Angeles' });
  const jsonRequests = [];
  page.on('request', request => { if (request.url().endsWith('.json')) jsonRequests.push(request.url()); });
  await page.clock.install({ time: new Date('2026-11-30T18:29:30Z') });
  await page.goto(pathToFileURL(listing).href);
  assert.deepEqual(await page.locator('#upcoming-events h3').allTextContents(), ['previous', 'gathering', 'undated']);
  const countdown = page.locator('[data-countdown]');
  assert.match(await countdown.innerText(), /2 days left/);
  await page.clock.fastForward(60000);
  assert.match(await countdown.innerText(), /Closes tomorrow/);
  await page.clock.setSystemTime(new Date('2026-12-02T18:29:30Z'));
  await page.reload();
  assert.match(await countdown.innerText(), /Closes today/);
  assert.equal(await page.locator('#past-events h3').innerText(), 'previous');
  const card = page.locator('.event-card').filter({ has: page.getByRole('heading', { name: 'gathering', exact: true }) });
  async function verifyRegisterTab(link) {
    const original = page.url();
    const [tab] = await Promise.all([page.waitForEvent('popup'), link.click()]);
    await tab.waitForURL(pathToFileURL(join(dir, 'form.html')).href);
    assert.equal(page.url(), original);
    assert.equal(await tab.evaluate(() => window.opener === null), true);
    await tab.close();
  }
  await verifyRegisterTab(card.getByRole('link', { name: 'Register' }));
  assert.ok(await page.locator('a[href="https://forms.gle/example"]').isVisible());
  await card.getByRole('link', { name: 'View event' }).click();
  const competition = name => page.locator('.event-competition').filter({ has: page.getByRole('heading', { name, exact: true }) });
  assert.ok(await competition('Chanting').getByText('Participation: Individual', { exact: true }).isVisible());
  assert.ok(await competition('Quiz').getByText('Participation: Team', { exact: true }).isVisible());
  assert.equal(await competition('Storytelling').getByText(/^Participation:/).count(), 0);
  await verifyRegisterTab(page.getByRole('link', { name: 'Register' }));
  await page.locator('.event-qr').evaluate(img => img.decode());
  assert.ok(await page.locator('.event-qr').isVisible());
  await page.clock.fastForward(60000);
  assert.ok(await page.getByText('Registration closed.').isVisible());
  assert.equal(await page.getByRole('link', { name: 'Register' }).count(), 0);
  assert.equal(await page.locator('.event-qr').isVisible(), false);
  await page.goto(pathToFileURL(listing).href);
  assert.equal(await card.getByRole('link', { name: 'Register' }).count(), 0);
  assert.deepEqual(await page.locator('#upcoming-events h3').allTextContents(), ['gathering', 'undated']);
  await page.clock.setSystemTime(new Date('2026-12-05T18:29:59Z'));
  await page.reload();
  assert.ok(await card.getByText('Today ·').isVisible());
  await page.clock.fastForward(60000);
  assert.deepEqual(await page.locator('#past-events h3').allTextContents(), ['gathering', 'previous']);
  assert.deepEqual(jsonRequests, []);
  console.log('Verified static event pages, local and external registration links, competitions, QR display, and independent Kolkata date cutoffs.');
} finally {
  await browser?.close();
  rmSync(root, { recursive: true, force: true });
}
