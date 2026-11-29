// Regenerate both README graphics with node scripts/readme-banner.mjs.
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const asset = (path) => new URL(`../${path}`, import.meta.url);
const font = (name, weight, path) => `
  @font-face {
    font-family: "${name}";
    font-weight: ${weight};
    src: url(data:font/woff2;base64,${readFileSync(asset(path)).toString('base64')}) format("woff2");
  }`;
const type = [
  font(
    'Space Grotesk Variable',
    '300 700',
    'node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  ),
  font(
    'Manrope Variable',
    '200 800',
    'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  ),
  font(
    'IBM Plex Mono',
    '400',
    'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
  ),
].join('');

// Ako, happy/wave pose, frame 0 (stride, sway, bounce, drift = 0).
const o = '#243451',
  fur = '#89bcdf',
  light = '#c1e2ef';
const ako = `
  <path fill="#213450" opacity=".18" d="M12 44h26v2H12z"/>
  <path fill="none" stroke="${o}" stroke-width="4" d="M15 37H8v-3H5v-5H8"/>
  <path fill="none" stroke="#ee9daa" stroke-width="2" d="M15 37H8v-3H5v-5H8"/>
  <path fill="${o}" d="M16 40h7v4h-9v-2h2z M28 40h7v4h-9v-2h2z"/>
  <path fill="#eea9b3" d="M16 41h5v2h-7v-1h2z M28 41h5v2h-7v-1h2z"/>
  <path fill="${o}" d="M17 27h16v3h3v11H14V30h3z"/>
  <path fill="#f8f4df" d="M18 28h14v3h2v9H16v-9h2z"/>
  <path fill="#c5dce0" d="M16 33h3v7h-3zM31 31h3v9h-3z"/>
  <path fill="#537fbe" d="M22 28h6v5h-6z"/>
  <path fill="#e8f9f0" d="M19 28h3v7l-3-3zM28 28h3v4l-3 3z"/>
  <path fill="#273c5b" d="M24 34h1v1h-1zM24 37h1v1h-1z"/>
  <path fill="#7ab9b3" d="M28 35h4v3h-4z"/>
  <path fill="#f6ca73" d="M30 32h1v4h-1z"/>
  <path fill="${o}" d="M10 7h9v2h12V7h9v2h3v10h-3v6h-3v3H16v-3h-4v-6H8V10h2z"/>
  <path fill="${fur}" d="M11 9h7v3h15V9h6v2h2v7h-4v7h-4v2H18v-3h-4v-7h-4v-6h1z"/>
  <path fill="#ee9daa" d="M12 11h4v7h-4zM35 11h4v7h-4z"/>
  <path fill="#ffccd1" d="M12 11h3v3h-3zM35 11h3v3h-3z"/>
  <path fill="${light}" d="M19 12h12v2H19zM16 14h5v4h-5zM18 10h4v2h-4z"/>
  <path fill="#fff2d8" d="M21 22h12v2h3v3h-4v2H21v-2h-3v-3h3z"/>
  <path fill="${o}" d="M18 20v-2h2v-1h2v1h1v2h-2v-1h-1v1zM29 20v-2h2v-1h2v1h1v2h-2v-1h-1v1z"/>
  <path fill="#e08b9b" d="M24 22h5v2h-1v1h-3v-1h-1zM16 23h3v1h-3zM34 23h3v1h-3z"/>
  <path fill="${o}" d="M24 26h1v1h4v-1h1v2h-6z"/>
  <path fill="white" d="M26 27h2v2h-2z"/>
  <path fill="${o}" d="M11 22h5v1h-5zM12 25h4v1h-4zM37 22h5v1h-5zM37 25h4v1h-4z"/>
  <path fill="${o}" d="M12 23h4v11h-4z"/>
  <path fill="${fur}" d="M12 22h3v4h-3z"/>
  <path fill="${o}" d="M34 31h3v7h-3z"/>
  <path fill="${fur}" d="M34 34h3v3h-3z"/>
  <g fill="#f6b84e">
    <path d="M7 4h2v3h3v2H9v3H7V9H4V7h3zM39 28h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/>
    <path d="M34 3h2v2h-2zM7 20h2v2H7z"/>
  </g>`;

const backdrop = (width, height, cx) => `
  <defs>
    <radialGradient id="glow" cx="${cx}" cy=".52" r=".58">
      <stop stop-color="#2455f5" stop-opacity=".24"/>
      <stop offset="1" stop-color="#2455f5" stop-opacity="0"/>
    </radialGradient>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="1" fill="#7a9dff" opacity=".19"/>
    </pattern>
    <clipPath id="frame"><rect width="${width}" height="${height}" rx="20"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${width}" height="${height}" fill="#050505"/>
    <rect width="${width}" height="${height}" fill="url(#glow)"/>
    <rect width="${width}" height="${height}" fill="url(#dots)" opacity=".56"/>
  </g>
  <rect x=".75" y=".75" width="${width - 1.5}" height="${height - 1.5}" rx="19.25"
    fill="none" stroke="#4d7cff" stroke-opacity=".45"/>`;

const banner = {
  name: 'banner',
  width: 1200,
  height: 400,
  graphic: `
    ${backdrop(1200, 400, '.81')}
    <path d="M70 63h38" stroke="#4d7cff" stroke-width="2"/>
    <text x="125" y="70" class="mono" fill="#7a9dff">DIVISIONS A / B / C</text>
    <text x="67" y="222" class="display brand" font-size="170">akoizo</text>
    <text x="70" y="287" class="display" font-size="49">Free Science Olympiad prep</text>
    <text x="72" y="337" class="body" font-size="26">Event lessons, practice tests, and study tools for teams.</text>
    <g transform="translate(957 199)" fill="none" stroke="#4d7cff">
      <circle r="147" opacity=".22"/>
      <circle r="116" opacity=".45" stroke-dasharray="2 8"/>
      <circle r="86" opacity=".27"/>
      <ellipse rx="184" ry="54" transform="rotate(-32)" opacity=".68"/>
      <ellipse rx="184" ry="54" transform="rotate(32)" opacity=".25"/>
      <path d="M-164 0h328M0 -164v328" opacity=".18"/>
      <circle r="66" fill="#0a1020" stroke="#4965a9"/>
      <circle cx="-122" cy="78" r="5" fill="#7a9dff"/>
      <circle cx="132" cy="-73" r="4" fill="#7a9dff"/>
      <circle cx="74" cy="84" r="3" fill="#7a9dff" opacity=".7"/>
    </g>
    <g transform="translate(899 141) scale(2.4)" shape-rendering="crispEdges">${ako}</g>`,
};

const companion = {
  name: 'ako-companion',
  width: 1000,
  height: 372,
  graphic: `
    ${backdrop(1000, 372, '.23')}
    <g transform="translate(212 187)" fill="none" stroke="#4d7cff">
      <circle r="129" opacity=".22"/>
      <circle r="108" stroke-dasharray="2 7" opacity=".55"/>
      <path d="M-142 0h284M0-142v284" opacity=".18"/>
      <path d="M-109-88h-15v15m233-15h15v15m-233 161h-15v-15m233 15h15v-15"
        transform="scale(1 1.25)" opacity=".7"/>
      <circle cx="-100" cy="42" r="4" fill="#7a9dff"/>
      <circle cx="98" cy="-46" r="4" fill="#7a9dff"/>
    </g>
    <g transform="translate(91 54) scale(5)" shape-rendering="crispEdges">${ako}</g>
    <path d="M389 109h519q16 0 16 16v123q0 16-16 16H389q-16 0-16-16v-42l-28-19 28-19v-43q0-16 16-16Z"
      fill="#0e0e0e" stroke="#4d7cff" stroke-opacity=".65"/>
    <text x="418" y="181" class="display" font-size="66">Ask Ako</text>
    <text x="421" y="228" class="body" font-size="30">Talk through a practice question.</text>`,
};

const output = asset('documents/readme/');
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  for (const { name, width, height, graphic } of [banner, companion]) {
    await page.setViewportSize({ width, height });
    await page.setContent(`
      <!doctype html><meta charset="utf-8">
      <style>
        ${type}
        body { margin: 0; }
        svg { display: block; }
        .display { font-family: "Space Grotesk Variable"; font-weight: 600; fill: #fff; letter-spacing: -.05em; }
        .brand { letter-spacing: -.075em; }
        .body { font-family: "Manrope Variable"; font-weight: 500; fill: #c8d2ed; }
        .mono { font: 20px "IBM Plex Mono"; letter-spacing: .12em; }
      </style>
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${graphic}</svg>`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      const usedFamilies = new Set(
        Array.from(document.querySelectorAll('svg text'), (node) =>
          getComputedStyle(node).fontFamily.replaceAll('"', ''),
        ),
      );
      for (const family of usedFamilies) {
        if (
          ![...document.fonts].some((font) => font.family === family && font.status === 'loaded')
        ) {
          throw new Error(`Could not load font: ${family}`);
        }
      }
    });
    await page.screenshot({
      path: fileURLToPath(new URL(`${name}.png`, output)),
      omitBackground: true,
    });
  }
} finally {
  await browser.close();
}
