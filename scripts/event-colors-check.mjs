import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3002';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const output = process.env.BLOOM_PREVIEWS || 'output/colors-qa';
await mkdir(output, { recursive: true });
const p = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: 'reduce',
});
const errors = [];
p.on('pageerror', (error) => errors.push(error.message));
let profile = {
  id: 'qa-student',
  role: 'student',
  displayName: 'Ada',
  schoolId: 'qa-school',
  schoolName: 'Science Team',
  schoolCommunityName: 'Science Team',
  schoolCommunityId: 'ppchs',
  division: 'C',
};
const payload = Buffer.from(
  JSON.stringify({
    sub: 'qa-student',
    user_id: 'qa-student',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
    aud: 'qa',
    iss: 'https://securetoken.google.com/qa',
    firebase: { sign_in_provider: 'password' },
  }),
).toString('base64url');
const token = Buffer.from('{"alg":"none"}').toString('base64url') + '.' + payload + '.signature';
await p.route('https://identitytoolkit.googleapis.com/**', (route) =>
  route.fulfill({
    json: route.request().url().includes('signInWithPassword')
      ? {
          localId: 'qa-student',
          email: 'qa@example.test',
          idToken: token,
          refreshToken: 'qa-refresh',
          expiresIn: '3600',
          registered: true,
        }
      : {
          users: [
            {
              localId: 'qa-student',
              email: 'qa@example.test',
              emailVerified: true,
              providerUserInfo: [
                {
                  providerId: 'password',
                  email: 'qa@example.test',
                  federatedId: 'qa@example.test',
                },
              ],
            },
          ],
        },
  }),
);
const selections = { A: [], B: [], C: [] };
let failSave = false;
await p.route('**/api/**', async (route) => {
  const url = new URL(route.request().url()),
    method = route.request().method();
  if (url.pathname === '/api/auth/profile') {
    if (method === 'PATCH') profile.division = route.request().postDataJSON().division;
    return route.fulfill({ json: profile });
  }
  if (url.pathname === '/api/progress')
    return route.fulfill({
      json: Array.from({ length: 24 }, (_, i) => ({
        type: 'Lesson',
        targetId: String(i),
        title: 'Lesson ' + (i + 1),
        eventName: 'Astronomy',
        eventId: 'astronomy',
        score: 5 + (i % 5),
        maxScore: 10,
        percentage: 50 + 10 * (i % 5),
        completedAt: new Date(Date.UTC(2026, 8, 1 + i * 4)).toISOString(),
      })),
    });
  if (url.pathname === '/api/dashboard')
    return route.fulfill({
      json: {
        profile,
        students: [],
        stats: { lessons: 0, practice: 0, ranked: 0, points: 0 },
        assignments: [
          'Electrostatics, historical ideas, and event reasoning',
          'Resistance and current',
          'Plate boundaries',
        ].map((title, i) => ({
          id: String(i),
          eventId: i === 2 ? 'dynamic-planet' : 'circuit-lab',
          eventName: i === 2 ? 'Dynamic Planet' : 'Circuit Lab',
          division: 'C',
          due: '2026-11-30',
          study: { title, kind: 'Lesson', targetId: 'lesson' + i },
        })),
        progress: {},
      },
    });
  if (url.pathname === '/api/event-selections') {
    if (method === 'PATCH') {
      if (failSave)
        return route.fulfill({ status: 503, json: { error: 'Could not save. Try again.' } });
      const { division, eventId, selected } = route.request().postDataJSON();
      selections[division] = selections[division].filter((id) => id !== eventId);
      if (selected) selections[division].push(eventId);
      return route.fulfill({ json: selections[division] });
    }
    return route.fulfill({ json: selections[url.searchParams.get('division')] });
  }
  return route.fulfill({ json: [] });
});
try {
  await p.goto(base + '/login/student');
  await p.getByLabel('Email address', { exact: true }).fill('qa@example.test');
  await p.getByLabel('Password', { exact: true }).fill('qa-test-password');
  await p.locator('form').getByRole('button', { name: 'Log in', exact: true }).click();
  const astronomy = p.getByRole('checkbox', { name: 'Compete in Astronomy', exact: true });
  await expect(astronomy).toBeEnabled();
  await expect(p.locator('.work-copy strong')).toHaveText([
    'Electrostatics, historical ideas, and event reasoning',
    'Resistance and current',
    'Plate boundaries',
  ]);
  assert.ok((await p.locator('.drift-summary .bloom-tile').first().boundingBox()).width <= 62);
  assert.ok((await p.locator('.drift-next').boundingBox()).height <= 150);
  await p.getByRole('button', { name: 'All assignments', exact: false }).click();
  await expect(p.locator('.assignment-row')).toHaveCount(3);
  await p.getByRole('button', { name: 'Study space', exact: true }).click();
  await expect(astronomy).toBeEnabled();

  await p.locator('.dashboard-tabs').getByText('Lessons', { exact: true }).click();
  await expect(p.locator('.orbit-cards a').first()).toHaveAttribute('href', /lessons\?lesson=/);
  await p.locator('.dashboard-tabs').getByText('My progress').click();
  await expect(p.locator('.o-chart circle')).toHaveCount(10);
  await p.locator('.weekly-data summary').click();
  await expect(p.locator('.weekly-data div')).toHaveCount(10);
  assert.ok(
    await p.locator('.o-work .o-table-wrap').evaluate((el) => el.scrollHeight > el.clientHeight),
  );
  await p.screenshot({ path: output + '/progress.png' });
  await p.locator('.dashboard-tabs').getByText('Study space').click();
  await expect(astronomy).toBeEnabled();
  await p.mouse.move(0, 0);
  await expect(astronomy).toHaveCSS('opacity', '0');
  await astronomy.focus();
  await expect(astronomy).toHaveCSS('opacity', '1');
  await astronomy.blur();
  await expect(p.locator('.event-card .slot-chip')).toHaveCount(0);
  await expect(p.locator('.event-selection')).not.toContainText(['I’m competing']);
  for (const [name, count] of [
    ['Pink', 3],
    ['Yellow', 3],
    ['Purple', 3],
    ['Blue', 2],
    ['Green', 3],
    ['Orange', 3],
  ]) {
    const pill = p.getByRole('button', { name: name + ' timeslot', exact: true });
    await pill.click();
    await expect(pill).toHaveAttribute('aria-pressed', 'true');
    await expect(p.locator('.event-card')).toHaveCount(count);
    assert.equal(
      await p
        .locator('.event-card')
        .evaluateAll(
          (cards, color) => cards.every((c) => c.dataset.slot === color),
          name.toLowerCase(),
        ),
      true,
    );
  }
  await p.getByRole('button', { name: 'Orange timeslot', exact: true }).click();
  await expect(p.locator('.event-card')).toHaveCount(23);
  await p.getByRole('button', { name: 'Pink timeslot', exact: true }).click();
  await p.getByRole('textbox', { name: 'Search events' }).fill('Astronomy');
  await expect(p.locator('.event-card')).toHaveCount(0);
  await p.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(p.locator('.event-card')).toHaveCount(23);
  await p.locator('.event-selection').filter({ has: astronomy }).hover();
  await expect(astronomy).toHaveCSS('opacity', '1');
  await astronomy.click();
  await expect(p.locator('.event-card').first()).toContainText('Astronomy');
  await expect(astronomy).toBeChecked();
  await p.reload();
  await expect(astronomy).toBeChecked();
  await expect(p.locator('.event-card').first()).toContainText('Astronomy');
  await p.getByRole('textbox', { name: 'Search events' }).fill('Forensics');
  await expect(p.locator('.event-card')).toHaveCount(1);
  await p.getByRole('textbox', { name: 'Search events' }).fill('');
  failSave = true;
  await astronomy.click();
  await expect(p.locator('.form-error')).toContainText('Could not save');
  await expect(astronomy).toBeChecked();
  failSave = false;
  await astronomy.click();
  await expect(astronomy).not.toBeChecked();
  await astronomy.click();
  await expect(astronomy).toBeChecked();
  await p.getByLabel('Your division', { exact: true }).selectOption('B');
  await expect(p.locator('.selection-summary')).toContainText('0 competition events');
  const divisionBColors = new Set();
  for (const [label, color, events] of [
    ['Yellow timeslot', 'yellow', ['Codebusters', 'Disease Detectives', 'Remote Sensing']],
    ['Orange timeslot', 'orange', ['Experimental Design', 'Solar System', 'Water Quality']],
    ['Purple timeslot', 'purple', ['Botany', 'Meteorology']],
    ['Green timeslot', 'green', ['Circuit Lab', 'Dynamic Planet', 'Food Science']],
    ['Blue timeslot', 'blue', ['Heredity', 'Rocks and Minerals', 'Thermodynamics']],
    ['Pink timeslot', 'pink', ['Anatomy and Physiology', 'Crime Busters', 'Write It Do It']],
    [
      'Self-scheduled builds',
      'gray',
      [
        'Boomilever',
        'Elastic Launched Gliders',
        'Hovercraft',
        'Ping-Pong Parachute',
        'Roller Coaster',
        'Scrambler',
      ],
    ],
  ]) {
    await p.getByRole('button', { name: label, exact: true }).click();
    const cards = p.locator('.event-card');
    await expect(cards).toHaveCount(events.length);
    for (const event of events) {
      await expect(cards.getByRole('heading', { name: event, exact: true })).toHaveCount(1);
    }
    await expect(p.locator(`.event-card[data-slot="${color}"]`)).toHaveCount(events.length);
    await expect(cards.locator('.slot-chip')).toHaveText(events.map(() => label));
    const cardColors = await cards.evaluateAll((elements) =>
      elements.map((card) => {
        const border = getComputedStyle(card);
        const title = getComputedStyle(card.querySelector('h3'));
        const chip = getComputedStyle(card.querySelector('.slot-chip'));
        return [border.borderTopWidth, border.borderTopColor, title.color, chip.color];
      }),
    );
    for (const [width, border, title, chip] of cardColors) {
      assert.equal(width, '3px');
      assert.equal(border, title);
      assert.equal(chip, title);
      divisionBColors.add(title);
    }
  }
  assert.equal(divisionBColors.size, 7);
  await p.getByLabel('Your division', { exact: true }).selectOption('C');
  await expect(astronomy).toBeChecked();
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.evaluate(() => (document.documentElement.dataset.motion = 'on'));
  await expect(astronomy).toHaveCSS('transition-duration', '0.22s, 0.22s');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const forensics = p.getByRole('checkbox', { name: 'Compete in Forensics', exact: true });
  await p.mouse.move(0, 0);
  await forensics.blur();
  await expect(forensics).toHaveCSS('opacity', '1');
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  selections.C.push(
    'forensics',
    'circuit-lab',
    'water-quality',
    'remote-sensing',
    'dynamic-planet',
  );
  await p.evaluate(() => window.dispatchEvent(new Event('akoizo:selections')));
  const rows = p.locator('.orbit-mine-rows');
  await expect(rows.locator('a')).toHaveCount(6);
  for (const theme of ['dark', 'light']) {
    await p.evaluate((theme) => (document.documentElement.dataset.theme = theme), theme);
    const colors = await p
      .locator('.stat-card strong')
      .evaluateAll((nodes) => nodes.map((el) => getComputedStyle(el).color));
    assert.equal(new Set(colors).size, 1);
    for (const width of [1440, 390, 320]) {
      await p.setViewportSize({ width, height: 1000 });
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      await rows.scrollIntoViewIfNeeded();
      const visibleRows = () =>
        rows.evaluate((el) => {
          const bottom = el.getBoundingClientRect().bottom;
          const top = el.querySelector('span').getBoundingClientRect().bottom;
          return [...el.querySelectorAll('a')].filter(
            (a) =>
              a.getBoundingClientRect().top >= top - 0.5 &&
              a.getBoundingClientRect().bottom <= bottom + 0.5,
          ).length;
        });
      await rows.evaluate((el) => (el.scrollTop = 0));
      await expect.poll(visibleRows).toBe(3);
      await rows.evaluate((el) => (el.scrollTop = el.scrollHeight));
      await expect.poll(visibleRows).toBe(3);
      await expect(rows.locator('a').last()).toBeInViewport();
      await rows.evaluate((el) => (el.scrollTop = 0));
      await p.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
      if (width !== 320)
        await p.screenshot({
          path: `${output}/dashboard-${theme}-${width}.png`,
          fullPage: true,
        });
    }
  }
  await p.setViewportSize({ width: 1440, height: 1000 });
  await p.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
  await p.locator('.slot-legend').scrollIntoViewIfNeeded();
  await p.screenshot({ path: output + '/refined-cards-dark.png' });
  await p
    .locator('.event-card-link')
    .filter({ has: p.getByRole('heading', { name: 'Astronomy', exact: true }) })
    .click();
  await expect(p.locator('.event-workspace')).toBeVisible();
  await p.screenshot({ path: output + '/event-light.png', fullPage: true });
  for (const route of ['/', '/mission', '/login/student', '/rankings']) {
    await p.goto(base + route);
    await p.setViewportSize({ width: 390, height: 844 });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
      route,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    'PASS: selected-first ordering, reload, filters, save failure, removal, division isolation, event navigation, two themes and mobile layouts. Authentication/API mocked; persistence covered by database tests.',
  );
} finally {
  await browser.close();
}
