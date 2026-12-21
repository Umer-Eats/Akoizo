import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { donationsOpen } from '@/lib/donate';
import { CountStats, RevealOnScroll, SchoolStrip } from '@/components/landing-clips';
import { GrowClip, PriceClip, TogetherClip } from '@/components/page-clips';
export const metadata = pageMetadata('/mission');

const personalSite = 'https://www.heyumerqureshi.com';

export default function Page() {
  const values = [
    [
      'Access without a price tag',
      'Helpful study tools should be within every student’s reach. Where you go to school or what you can spend shouldn’t decide how far your curiosity takes you.',
    ],
    [
      'Confidence through practice',
      'Build understanding, test your knowledge, and grow one step at a time. We believe mistakes are part of learning, and progress is worth celebrating.',
    ],
    [
      'Progress together',
      'Share curiosity, support your school community, and find inspiration in students everywhere. A little friendly competition can bring out our best.',
    ],
  ];
  const story = [
    [
      'Who is Umer?',
      'Umer Qureshi is a high school student from Pembroke Pines, Florida, working where electrical engineering meets neuroscience. He tends to learn a subject by building something real with it: robots, apps, and study tools.',
    ],
    [
      'Why he built Akoizo',
      'Science Olympiad preparation is scattered across old papers, shared drives, and whatever a team can afford. Umer founded Akoizo to put lessons, practice tests, grading, and team organization in one free place, so a student without a tutor can prepare as well as one with.',
    ],
    [
      'The goal',
      'His mission is to serve everyone, regardless of economic or social differences. For Akoizo that means no paywalls and no ads: every lesson and every practice test stays free, for every school.',
    ],
  ];
  const work = [
    [
      'RADIX',
      'An autonomous all-terrain robot that removes invasive Brazilian peppertree. Umer leads the team as a Lemelson-MIT InvenTeam, with a patent pending.',
    ],
    [
      'Iris AI',
      'An iOS app that helps visually impaired people navigate, running entirely on the phone. Global winner of OTIS Made to Move Communities.',
    ],
    [
      'Korah',
      'A free standardized education tool, built with a team of classmates, that has reached more than 100,000 people.',
    ],
    [
      'Coffee House',
      'An online study cafe where around 300 classmates sit down and focus together.',
    ],
  ];
  return (
    <main id="main" className="atlas home-long">
      <RevealOnScroll />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: 'Umer Qureshi',
            url: personalSite,
            description: 'Student engineer and researcher, and the founder of Akoizo.',
            homeLocation: { '@type': 'Place', name: 'Pembroke Pines, Florida' },
          }).replace(/</g, '\\u003c'),
        }}
      />
      <section className="home-hero page-hero-center">
        <small>Our mission</small>
        <h1>
          Every team deserves
          <br />
          <span>the same chance to practice.</span>
        </h1>
        <p>
          Akoizo puts Science Olympiad lessons, labs and tests in one place, free for every school.
        </p>
      </section>

      <CountStats
        stats={[
          [369, 'free lessons'],
          [360, 'free practice tests'],
          [44, 'event courses'],
          [0, 'ads, ever'],
        ]}
      />

      <section id="values" className="home-block">
        <header className="home-head">
          <div>
            <small>What we believe</small>
            <h2>Three ideas behind every page.</h2>
          </div>
          <p>They decide what we build next, and what we never will.</p>
        </header>
        <div className="page-trio">
          {values.map(([h, p], i) => (
            <article key={h}>
              {[<PriceClip key="p" />, <GrowClip key="g" />, <TogetherClip key="t" />][i]}
              <h3>{h}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="who-we-are" className="atlas-split page-founder">
        <div>
          <small>Founder</small>
          <h2>Umer Qureshi</h2>
          <p>Student engineer and researcher from Pembroke Pines, Florida.</p>
          <div className="atlas-actions">
            <a href={personalSite}>
              Visit Umer’s site <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
        <ol className="page-story">
          {story.map(([h, p], i) => (
            <li key={h}>
              <span className="page-num">0{i + 1}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </li>
          ))}
        </ol>
      </section>

      <SchoolStrip />

      <section className="home-block">
        <header className="home-head">
          <div>
            <small>Beyond Akoizo</small>
            <h2>Built by someone who builds.</h2>
          </div>
          <p>A few of the other projects Umer leads.</p>
        </header>
        <div className="page-grid">
          {work.map(([h, p]) => (
            <article key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
        <a className="page-more" href={personalSite + '/projects'}>
          All projects <ArrowUpRight size={16} />
        </a>
      </section>

      <section className="home-final">
        <h2>Start practicing today.</h2>
        <p>Every lesson and every test is free, for every school.</p>
        <div className="atlas-actions">
          <Link href="/login/student">Start studying</Link>
          {donationsOpen ? (
            <Link href="/support">Support Akoizo</Link>
          ) : (
            <Link href="/contact">Add your school</Link>
          )}
        </div>
      </section>
    </main>
  );
}
