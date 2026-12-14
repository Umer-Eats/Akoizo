import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { Notes, PageHero } from '@/components/landing-page';
import { commonsLessonFigures } from '@/lib/lesson-reference-commons';
import { additionalLessonFigures } from '@/lib/lesson-reference-expansion';
import { lessonReferenceFigures } from '@/lib/lesson-reference-figures';
import { furtherLessonFigures } from '@/lib/lesson-reference-further';
import { atlasImages } from '@/lib/lesson-atlas';
import { phetAttribution } from '@/lib/lesson-extras';
import { allPracticeTests } from '@/lib/practice-catalog';
import '../legal.css';

export const metadata = pageMetadata('/credits');

type Credit = {
  title: string;
  src?: string;
  source: string;
  author: string;
  license: string;
  licenseUrl: string;
};

const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {label}
  </a>
);

/** Every third-party figure, once each, from the same records the lessons display. */
function figureCredits(): Credit[] {
  const all: Credit[] = [
    ...commonsLessonFigures,
    ...additionalLessonFigures,
    ...lessonReferenceFigures,
    ...furtherLessonFigures,
    ...Object.values(atlasImages),
  ];
  // Several figures can come from one textbook page, so the image itself identifies a figure.
  const unique = new Map<string, Credit>();
  for (const figure of all) {
    const key = figure.src ?? figure.source;
    if (!unique.has(key)) unique.set(key, figure);
  }
  return [...unique.values()].sort((a, b) => a.title.localeCompare(b.title));
}

/** Tournaments whose published tests Akoizo adapted or imported for practice. */
function tournamentCredits() {
  const groups = new Map<
    string,
    { competition: string; year: number; url: string; tests: number }
  >();
  for (const test of allPracticeTests) {
    if (test.origin === 'original') continue;
    const key = `${test.competition}|${test.year}`;
    const group = groups.get(key) ?? {
      competition: test.competition,
      year: test.year,
      url: test.sourceUrl,
      tests: 0,
    };
    group.tests++;
    groups.set(key, group);
  }
  return [...groups.values()].sort(
    (a, b) => a.competition.localeCompare(b.competition) || b.year - a.year,
  );
}

const software: [string, string, string][] = [
  ['Next.js', 'MIT', 'https://github.com/vercel/next.js'],
  ['React and React DOM', 'MIT', 'https://react.dev'],
  ['Firebase JavaScript SDK and Firebase Admin SDK', 'Apache-2.0', 'https://firebase.google.com'],
  ['Turso serverless driver', 'MIT', 'https://github.com/tursodatabase/serverless'],
  ['Vercel Web Analytics', 'MIT', 'https://vercel.com/docs/analytics'],
  ['Leaflet', 'BSD-2-Clause', 'https://leafletjs.com'],
  ['Lucide icons', 'ISC', 'https://lucide.dev'],
  ['jsPDF', 'MIT', 'https://github.com/parallax/jsPDF'],
  ['docx', 'MIT', 'https://github.com/dolanmiu/docx'],
  ['JSZip', 'MIT (dual-licensed MIT or GPL-3.0)', 'https://stuk.github.io/jszip/'],
  ['html-to-image', 'MIT', 'https://github.com/bubkoo/html-to-image'],
  ['uuid', 'MIT', 'https://github.com/uuidjs/uuid'],
];

const fonts: [string, string][] = [
  ['Manrope', 'https://fonts.google.com/specimen/Manrope'],
  ['Space Grotesk', 'https://fonts.google.com/specimen/Space+Grotesk'],
  ['IBM Plex Mono', 'https://fonts.google.com/specimen/IBM+Plex+Mono'],
];

export default function CreditsPage() {
  const figures = figureCredits();
  const licenses = new Map<string, number>();
  for (const f of figures) licenses.set(f.license, (licenses.get(f.license) ?? 0) + 1);
  const tournaments = tournamentCredits();
  return (
    <main id="main" className="lx-page">
      <PageHero
        label="Sources and credits"
        title="Standing on generous shoulders."
        lead="Akoizo is free because scientists, teachers, tournament volunteers and open-source developers share their work. Every outside source Akoizo uses is credited here."
      />

      <Notes id="akoizo" num={1} label="Akoizo's own work">
        <div className="lx-legal">
          <p>
            Akoizo&rsquo;s source code and original lessons are © 2026 Umer Qureshi and Akoizo
            contributors, released under the{' '}
            {ext('https://opensource.org/license/mit', 'MIT License')}. The MIT License does not
            cover the third-party material listed below, which keeps its own license. Akoizo is not
            affiliated with, endorsed by, or sponsored by Science Olympiad, Inc. or any organization
            listed on this page.
          </p>
          <p>
            Akoizo&rsquo;s mascot Ako and its title artwork were created for Akoizo with AI image
            generation. Study binders, cheat sheets, courses, ranked tests, Ako&rsquo;s replies and
            AI feedback are generated with Google Gemini and may contain mistakes.
          </p>
        </div>
      </Notes>

      <Notes id="science-olympiad" num={2} label="Science Olympiad">
        <div className="lx-legal">
          <p>
            &ldquo;Science Olympiad&rdquo; and event names are trademarks of Science Olympiad, Inc.
            The 2027 Division A, B and C rules manuals are © Science Olympiad, Inc.; Akoizo shows
            them for study reference, and the official versions, clarifications and FAQs are at{' '}
            {ext('https://www.soinc.org', 'soinc.org')}. Always follow the official rules and your
            tournament&rsquo;s instructions.
          </p>
        </div>
      </Notes>

      <Notes
        id="tests"
        num={3}
        label="Tournament practice tests"
        title={`${tournaments.length} tournaments shared their tests.`}
      >
        <div className="lx-legal">
          <p>
            Practice tests marked as adapted come from tests that tournaments and their test writers
            published publicly, most through the{' '}
            {ext('https://scioly.org/tests', 'Scioly.org Test Exchange')} and{' '}
            {ext('https://www.soinc.org', 'Science Olympiad')}. Each test remains © its tournament
            and authors; Akoizo converts it for interactive, non-commercial study and links the
            original. Test writers who would like a test credited differently or removed can email{' '}
            <a href="mailto:akoizo.registration@gmail.com?subject=Practice%20test%20credit">
              akoizo.registration@gmail.com
            </a>
            .
          </p>
          <details>
            <summary>All {tournaments.length} tournaments and years</summary>
            <ul className="lx-credit-list">
              {tournaments.map((t) => (
                <li key={`${t.competition}-${t.year}`}>
                  {ext(t.url, `${t.competition} (${t.year})`)}: {t.tests}{' '}
                  {t.tests === 1 ? 'test' : 'tests'}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </Notes>

      <Notes
        id="figures"
        num={4}
        label="Figures and images"
        title={`${figures.length} figures, each credited.`}
      >
        <div className="lx-legal">
          <p>
            Lesson figures come from {ext('https://commons.wikimedia.org', 'Wikimedia Commons')},{' '}
            {ext('https://openstax.org', 'OpenStax')} (Rice University),{' '}
            {ext('https://libretexts.org', 'LibreTexts')},{' '}
            {ext('https://opentextbc.ca', 'BCcampus OpenEd')},{' '}
            {ext('https://pdb101.rcsb.org', 'RCSB PDB-101')} and U.S. government agencies including
            NASA, NOAA, USGS, CDC, NIH, NIST and FDA. Each figure is shown unaltered with its author
            and license beside it in the lesson. Material under a NonCommercial license is used only
            because Akoizo is non-commercial.
          </p>
          <p>
            By license:{' '}
            {[...licenses.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([license, count]) => `${license} (${count})`)
              .join(', ')}
            .
          </p>
          <details>
            <summary>Every figure, author and license</summary>
            <ul className="lx-credit-list">
              {figures.map((f) => (
                <li key={f.src ?? f.source}>
                  {ext(f.source, f.title)} by {f.author}, {ext(f.licenseUrl, f.license)}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </Notes>

      <Notes id="simulations" num={5} label="Simulations, maps and textbooks">
        <div className="lx-legal">
          <ul>
            <li>
              {phetAttribution.replace(' (https://phet.colorado.edu).', '. ')}
              {ext('https://phet.colorado.edu', 'phet.colorado.edu')}
            </li>
            <li>
              Map data ©{' '}
              {ext('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors')},
              available under the Open Database License; map tiles by the OpenStreetMap Foundation.
              Address search by {ext('https://www.geoapify.com', 'Geoapify')}.
            </li>
            <li>
              Further-reading links point to free textbooks and references from OpenStax,
              LibreTexts, BCcampus, {ext('https://ocw.mit.edu', 'MIT OpenCourseWare')}, NASA, NOAA,
              USGS, CDC, NIH, the Smithsonian and others. They are linked, not copied, and belong to
              their publishers.
            </li>
          </ul>
        </div>
      </Notes>

      <Notes id="software" num={6} label="Software and fonts">
        <div className="lx-legal">
          <ul className="lx-credit-list">
            {software.map(([name, license, url]) => (
              <li key={name}>
                {ext(url, name)}: {license}
              </li>
            ))}
            {fonts.map(([name, url]) => (
              <li key={name}>
                {ext(url, name)} typeface: SIL Open Font License 1.1, distributed through Fontsource
              </li>
            ))}
          </ul>
          <p>
            Akoizo runs on {ext('https://vercel.com', 'Vercel')},{' '}
            {ext('https://turso.tech', 'Turso')} and{' '}
            {ext('https://firebase.google.com', 'Google Firebase')}, with AI features by{' '}
            {ext('https://ai.google.dev', 'Google Gemini')}. See the{' '}
            <Link href="/privacy">Privacy Policy</Link> for how each one handles data.
          </p>
        </div>
      </Notes>
    </main>
  );
}
