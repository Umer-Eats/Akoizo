import Link from 'next/link';
import { ArrowUpRight, Mail } from 'lucide-react';
import { pageMetadata } from '@/lib/seo';
import { RevealOnScroll } from '@/components/landing-clips';
import { EmailClip, RosterClip } from '@/components/page-clips';

export const metadata = pageMetadata('/contact');

const contactEmail = 'akoizo.registration@gmail.com';
const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent('Add our school to Akoizo')}`;

export default function ContactPage() {
  const steps = [
    [
      'Tell us about your school',
      'Send the school’s name, city and state, and which Science Olympiad divisions you compete in: A, B, or C.',
    ],
    [
      'Tell us who is coaching',
      'Include the name and school email of the teacher or coach who will run the team, so the instructor account goes to the right person.',
    ],
    [
      'Get set up',
      'The Registration Team replies with instructor access. From there you create your school’s study group and share its joining password with your students.',
    ],
  ];
  const questions = [
    ['Does it cost anything?', 'No. Akoizo is free for every school, with no paywalls and no ads.'],
    [
      'How long does setup take?',
      'The Registration Team replies by email with instructor access. From there you create your study group yourself.',
    ],
    [
      'Which divisions are supported?',
      'Division A, B and C, with lessons and practice tests for every event.',
    ],
  ];
  return (
    <main id="main" className="atlas home-long">
      <RevealOnScroll />
      <section className="home-hero atlas-split">
        <div>
          <small>Contact</small>
          <h1>
            Bring Akoizo
            <br />
            <span>to your school.</span>
          </h1>
          <p>Coaches can request a free account for the whole team. One email is all it takes.</p>
          <div className="atlas-actions">
            <a href={mailto}>
              <Mail size={18} /> Email registration
            </a>
            <Link href="/mission#who-we-are">Who runs Akoizo?</Link>
          </div>
          <p className="page-address">{contactEmail}</p>
        </div>
        <EmailClip to={contactEmail} />
      </section>

      <section className="home-block">
        <header className="home-head">
          <div>
            <small>What to send</small>
            <h2>Three things, then you are set.</h2>
          </div>
          <p>
            Write it however you like. These details just help us set things up right the first
            time.
          </p>
        </header>
        <ol className="page-timeline">
          {steps.map(([h, p], i) => (
            <li key={h}>
              <span className="page-num">0{i + 1}</span>
              <div>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="atlas-split home-flip">
        <RosterClip />
        <div>
          <small>After setup</small>
          <h2>Your students join in seconds.</h2>
          <p>
            Share the joining password and watch your roster fill in. Every student lands on your
            team, ready to pick their events.
          </p>
        </div>
      </section>

      <section id="questions" className="atlas-split">
        <h2>Before you write</h2>
        <div>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="home-final">
        <h2>Questions first? Just ask.</h2>
        <p>{contactEmail}</p>
        <div className="atlas-actions">
          <a href={mailto}>
            Email registration <ArrowUpRight size={18} />
          </a>
          <Link href="/coaches">What coaches get</Link>
        </div>
      </section>
    </main>
  );
}
