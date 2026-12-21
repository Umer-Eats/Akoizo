import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3127';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/study-tools');
  const table = await page.locator('.bloom-directory .bloom-link').evaluateAll((links) =>
    links.map((l) => ({
      url: l.href,
      html: l.querySelector('.bloom-tile').outerHTML,
      name: l.querySelector('.bloom-tile span').textContent,
    })),
  );
  assert.equal(table.length, 63);
  await page.goto(base + '/');
  for (const [division, count] of [
    ['C', 23],
    ['B', 23],
    ['A', 17],
  ]) {
    await page
      .locator('.bloom-switch')
      .getByText('Division ' + division)
      .click();
    await expect(page.locator('.bloom-grid')).toHaveAttribute('data-division', division);
    const tiles = await page
      .locator('.bloom-grid .bloom-tile')
      .evaluateAll((tiles) =>
        tiles.map((t) => [
          t.querySelector('small').textContent,
          t.querySelector('strong').textContent,
          t.outerHTML,
        ]),
      );
    assert.equal(tiles.length, count);
    assert.equal(new Set(tiles.map((t) => t[1])).size, count);
    for (const [i, [num, sym, html]] of tiles.entries()) {
      assert.equal(num, String(i + 1).padStart(2, '0'));
      assert.ok(
        table.some((entry) => entry.html === html),
        sym,
      );
    }
  }
  for (const path of [
    '/login/student',
    '/login/instructor',
    '/study-tools',
    '/study-tools/division-c/electric-vehicle',
    '/rankings',
    '/privacy',
    '/credits',
    '/support',
    '/mission',
    '/contact',
    '/donate',
    '/',
  ]) {
    await page.goto(base + path);
    if (path === '/') await expect(page.locator('html')).toHaveAttribute('data-reveal', 'ready');
    if (path.includes('login'))
      await expect(page.locator('.auth-card')).toHaveCSS('background-image', 'none');
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 920 });
      if (
        process.env.BLOOM_PREVIEWS &&
        width !== 320 &&
        (path === '/' || path === '/login/student' || path.endsWith('electric-vehicle'))
      ) {
        await page.evaluate(async () => {
          await document.fonts.ready;
          window.scrollTo({ top: 0, behavior: 'instant' });
        });
        const prefix = process.env.BLOOM_PREVIEWS + '/' + width;
        await page.screenshot({
          caret: 'initial',
          path:
            prefix +
            (path === '/' ? 'home' : path.endsWith('student') ? 'login' : 'guide') +
            '.png',
        });
        if (path === '/login/student')
          await page
            .locator('.lx-footer')
            .screenshot({ caret: 'initial', path: prefix + 'footer.png' });
      }
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        path + ' ' + width,
      );
    }
  }
  const queue = [...table];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (queue.length) {
        const { url, name } = queue.pop();
        const response = await page.request.get(url);
        assert.equal(response.status(), 200, url);
        const html = (await response.text()).split('</main>')[0];
        assert.ok(
          html.includes('class="bloom-tile"') && html.includes('title="' + name + '"'),
          url,
        );
        assert.ok(!html.includes('SCIENCE OLYMPIAD / DIVISION'), url);
      }
    }),
  );
  assert.deepEqual(errors, []);
  console.log(
    'All 63 guide pages, event symbols, tile matches, login cards and responsive public routes passed.',
  );
} finally {
  await browser.close();
}
