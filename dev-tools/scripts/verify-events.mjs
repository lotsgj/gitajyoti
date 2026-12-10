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
  const driveShare = 'https://drive.google.com/file/d/example/view?resourcekey=test';
  const editions = [
    { id: 'undated', startDate: null, registerUrl: 'https://forms.gle/example' },
    { id: 'gathering', startDate: '2026-12-04', endDate: '2026-12-05', 'registration-closes-date': '2026-12-02', registerUrl: 'form.html', registerQr: 'qr.png' },
    { id: 'previous', startDate: '2026-12-01' },
  ].map(event => ({ title: event.id, summary: 'Example gathering', ...event }));
  for (const event of editions) {
    const dir = join(events, event.id);
    mkdirSync(dir);
    const competitions = event.registerQr ? [
      { id: 'chanting', title: 'Chanting', summary: 'Recite a shloka.', guidelinesUrl: 'rules.html', participation: 'individual' },
      { id: 'quiz', title: 'Quiz', summary: 'Answer questions together.', eligibility: 'All ages', guidelinesUrl: driveShare, participation: 'team', minTeamSize: 2, maxTeamSize: 3 },
      { id: 'poster', title: 'Poster', summary: 'Create a poster.', participation: 'individual', guidelinesUrl: 'qr.png' },
      { id: 'storytelling', title: 'Storytelling', summary: 'Share a story.' },
    ] : [];
    writeFileSync(join(dir, 'event-details.json'), JSON.stringify({ competitions }));
  }
  const dir = join(events, 'gathering');
  writeFileSync(join(dir, 'rules.html'), '<h1>Chanting rules</h1>');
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
  assert.match(await countdown.innerText(), /2 Days Left/);
  await page.clock.fastForward(60000);
  assert.match(await countdown.innerText(), /1 Day Left/);
  await page.clock.setSystemTime(new Date('2026-12-02T18:29:30Z'));
  await page.reload();
  assert.match(await countdown.innerText(), /Closes Today/);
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
  assert.equal(await page.locator('#chanting').count(), 1);
  for (const [group, titles] of [['Individual competitions', ['Chanting', 'Poster']], ['Team competitions', ['Quiz']], ['Participation to be announced', ['Storytelling']]]) {
    const section = page.getByRole('region', { name: group, exact: true });
    assert.deepEqual(await section.getByRole('heading', { level: 4 }).allTextContents(), titles);
  }
  assert.ok(await competition('Quiz').getByText('2–3 per team', { exact: true }).isVisible());
  const dialog = page.getByRole('dialog');
  const chantingLink = competition('Chanting').getByRole('link', { name: 'Open Chanting guidelines dialog', exact: true });
  await chantingLink.click();
  assert.ok(await dialog.getByRole('heading', { name: 'Chanting guidelines' }).isVisible());
  assert.equal(await dialog.getByText('Recite a shloka.').count(), 0);
  await page.frameLocator('.guidelines-dialog iframe').getByRole('heading', { name: 'Chanting rules' }).waitFor();
  await page.keyboard.press('Escape');
  assert.ok(await chantingLink.evaluate(link => link === document.activeElement));
  await page.locator('.guidelines-dialog iframe').waitFor({ state: 'detached' });

  await competition('Poster').getByRole('link', { name: 'Open Poster guidelines dialog' }).click();
  const poster = dialog.getByRole('img', { name: 'Poster guidelines' });
  await poster.evaluate(image => image.decode());
  for (const [width, height] of [[1280, 900], [390, 844]]) {
    await page.setViewportSize({ width, height });
    const panel = await dialog.boundingBox();
    const header = await dialog.locator('header').boundingBox();
    const image = await poster.boundingBox();
    assert.ok(Math.abs(panel.y - height * 0.05) < 1);
    assert.ok(Math.abs(panel.y + panel.height - height * 0.95) < 1);
    assert.ok(Math.abs(image.y - header.y - header.height) < 1);
    assert.ok(Math.abs(panel.y + panel.height - image.y - image.height) <= 2);
  }
  await dialog.getByRole('button', { name: 'Close guidelines' }).click();

  const drivePreview = driveShare.replace('/view?', '/preview?');
  await page.context().route('https://drive.google.com/**', route => route.fulfill({
    contentType: 'text/html', headers: { 'X-Frame-Options': 'DENY' }, body: '<h1>Quiz rules</h1>',
  }));
  await Promise.all([
    page.waitForResponse(drivePreview),
    competition('Quiz').getByRole('link', { name: 'Open Quiz guidelines dialog', exact: true }).click(),
  ]);
  assert.ok(await dialog.getByRole('heading', { name: 'Quiz guidelines' }).isVisible());
  const [rulesTab] = await Promise.all([
    page.waitForEvent('popup'), dialog.getByRole('link', { name: 'Open guidelines in a new tab' }).click(),
  ]);
  await rulesTab.waitForURL(driveShare);
  await rulesTab.getByRole('heading', { name: 'Quiz rules' }).waitFor();
  await rulesTab.close();
  await dialog.getByRole('button', { name: 'Close guidelines' }).click();
  assert.equal(await competition('Storytelling').getByRole('link', { name: 'Open Storytelling guidelines dialog', exact: true }).count(), 0);
  const topRegistration = page.locator('.event-registration-panel');
  const closingRegistration = page.locator('.event-closing-cta');
  const registrationButtons = page.locator('.event-register');
  assert.equal(await registrationButtons.count(), 2);
  assert.equal(await registrationButtons.nth(0).innerText(), await registrationButtons.nth(1).innerText());
  await verifyRegisterTab(topRegistration.locator('.event-register'));
  await verifyRegisterTab(closingRegistration.locator('.event-register'));
  await verifyRegisterTab(topRegistration.locator('.event-qr-link'));
  await verifyRegisterTab(closingRegistration.locator('.closing-cta-qr'));
  const qrCodes = page.locator('.event-qr');
  assert.equal(await qrCodes.count(), 2);
  await qrCodes.evaluateAll(images => Promise.all(images.map(image => image.decode())));
  assert.deepEqual(await qrCodes.evaluateAll(images => images.map(image => image.checkVisibility())), [true, true]);
  await page.clock.fastForward(60000);
  const closedMessages = page.getByText('Registration closed.', { exact: true });
  assert.equal(await closedMessages.count(), 2);
  assert.deepEqual(await closedMessages.evaluateAll(elements => elements.map(element => element.checkVisibility())), [true, true]);
  assert.equal(await page.getByRole('link', { name: 'Register' }).count(), 0);
  assert.deepEqual(await qrCodes.evaluateAll(images => images.map(image => image.checkVisibility())), [false, false]);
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
