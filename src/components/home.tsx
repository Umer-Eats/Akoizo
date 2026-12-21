'use client';
import Link from 'next/link';
import { PublicTable } from './public-table';
import {
  CountStats,
  HeroFloats,
  LabClip,
  LessonClip,
  NotesClip,
  RankClip,
  RecallClip,
  SchoolStrip,
  TableClip,
  TeamClip,
  TestClip,
  RevealOnScroll,
} from './landing-clips';
import { LessonReel } from './lesson-reel';
import { BookOpen, FlaskConical, Trophy, ArrowUpRight } from 'lucide-react';

const questions = [
  [
    'Is Akoizo really free?',
    'Yes. No paywalls and no ads. Every lesson and every practice test stays free, for every school.',
  ],
  [
    'Who can use it?',
    'Science Olympiad students in Division A, B and C, and the teachers and coaches who run their teams.',
  ],
  [
    'How does my school join?',
    'A coach emails us with the school’s name, location and divisions. Once set up, the coach shares a joining password with students.',
  ],
  [
    'Can I look around before signing in?',
    'Yes. Every event has a public study guide, and you can explore all three divisions.',
  ],
  [
    'Is Akoizo part of Science Olympiad?',
    'No. Akoizo is an independent learning project and is not affiliated with Science Olympiad, Inc.',
  ],
];

const tools = [
  {
    label: 'Lessons',
    title: 'A quick check after every idea.',
    text: 'Short units with worked examples. Answer a check and watch your mastery move.',
    clip: <LessonClip />,
  },
  {
    label: 'Notes',
    title: 'Notes that link themselves.',
    text: 'Wrap an idea in double brackets and it connects to every event that uses it.',
    clip: <NotesClip />,
  },
  {
    label: 'Past tests',
    title: 'Real papers, graded on the key.',
    text: 'Fill in the answer sheet under a timer and see your accuracy over time.',
    clip: <TestClip />,
  },
];

export function Home() {
  return (
    <main id="main" className="atlas home-long">
      <RevealOnScroll />
      <section id="events" className="atlas-split home-hero">
        <div>
          <small>Science Olympiad</small>
          <h1>
            Pick an event.
            <br />
            <span>Try a lesson.</span>
          </h1>
          <p>
            Lessons, virtual labs and real practice tests for every event, in one study space your
            whole team shares. Free for every school.
          </p>
          <div className="atlas-actions">
            <Link href="/login/student">Student sign in</Link>
            <Link href="/study-tools">Study tools</Link>
          </div>
        </div>
        <div className="home-hero-table">
          <PublicTable />
          <HeroFloats />
        </div>
      </section>

      <SchoolStrip />

      <CountStats
        stats={[
          [44, 'event courses'],
          [369, 'lessons'],
          [360, 'practice tests'],
          [14501, 'practice questions'],
        ]}
      />

      <section id="season" className="atlas-split">
        <div>
          <small>Your season</small>
          <h2>Watch your table fill in.</h2>
          <p>
            Every event starts as an outline. Lessons, past tests and labs shade it in as you master
            it, so you always know which event to study next.
          </p>
        </div>
        <TableClip />
      </section>

      <section id="tools" className="home-block">
        <header className="home-head">
          <div>
            <small>Study tools</small>
            <h2>Everything for an event, in one place.</h2>
          </div>
          <p>Read it, write it down, then prove it on a real paper. Each tool feeds the others.</p>
        </header>
        <div className="clip-tools">
          {tools.map((t) => (
            <article key={t.label} className="clip-tool">
              {t.clip}
              <h3>{t.title}</h3>
              <p>{t.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="lesson" className="home-block home-lesson">
        <header className="home-head">
          <div>
            <small>Inside a lesson</small>
            <h2>Learn it, practice it, test it, prove it.</h2>
          </div>
          <p>
            This is the real Astronomy course. Every lesson moves through the same four stages and
            ends with a checkpoint that unlocks the next unit. Tap a stage to look closer.
          </p>
        </header>
        <LessonReel />
      </section>

      <section id="labs" className="atlas-split home-flip">
        <LabClip />
        <div>
          <small>Virtual labs</small>
          <h2>Make a prediction, then move the slider.</h2>
          <p>
            Labs let you change one thing at a time and watch the result. Write a hypothesis, test
            it, and keep every trial in your lab notebook.
          </p>
        </div>
      </section>

      <section id="recall" className="atlas-split">
        <div>
          <small>Practice</small>
          <h2>Recall it before you test it.</h2>
          <p>
            Short recall rounds pull straight from each lesson. Your first try counts, so you learn
            what you really know before the tournament does.
          </p>
        </div>
        <RecallClip />
      </section>

      <section id="rankings" className="atlas-split home-flip">
        <RankClip />
        <div>
          <small>Ranked tests</small>
          <h2>Climb the board with your team.</h2>
          <p>
            Ranked tests score every school on the same paper. See where you stand this week and
            which events would move you up.
          </p>
          <div className="atlas-actions">
            <Link href="/rankings">See the rankings</Link>
          </div>
        </div>
      </section>

      <section id="coaches" className="atlas-split">
        <div>
          <small>For coaches</small>
          <h2>See which events need another practice.</h2>
          <p>
            Every student on every event in one grid. Spot the gaps weeks before the tournament,
            then assign the lesson that fills them.
          </p>
          <div className="atlas-actions">
            <Link href="/coaches">Explore team tools</Link>
          </div>
        </div>
        <TeamClip />
      </section>

      <section className="atlas-cards" id="toolkit">
        {[
          {
            Icon: BookOpen,
            title: 'Event guides',
            url: '/study-tools#catalog',
            text: 'Browse the topics in your division.',
          },
          {
            Icon: FlaskConical,
            title: 'Sample lesson',
            url: '#lesson',
            text: 'Trace the life of a star.',
          },
          {
            Icon: Trophy,
            title: 'Rankings',
            url: '/rankings',
            text: 'Find your team on the leaderboard.',
          },
        ].map(({ Icon, title, url, text }) => (
          <Link key={title} href={url}>
            <ArrowUpRight style={{ float: 'right' }} />
            <Icon size={28} />
            <h2>{title}</h2>
            <p>{text}</p>
          </Link>
        ))}
      </section>

      <section id="questions" className="atlas-split">
        <h2>Joining a team</h2>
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
        <div className="home-final-tiles" aria-hidden="true">
          {[
            ['pink', 'Ap'],
            ['yellow', 'Dd'],
            ['purple', 'As'],
            ['blue', 'Rm'],
            ['green', 'Ci'],
            ['orange', 'Th'],
          ].map(([slot, sym], i) => (
            <span
              key={sym}
              className="clip-chip"
              data-slot={slot}
              style={{ animationDelay: `${i * 0.18}s` }}
            >
              {sym}
            </span>
          ))}
        </div>
        <h2>Your table is waiting.</h2>
        <p>Pick an event and start the first lesson tonight.</p>
        <div className="atlas-actions">
          <Link href="/login/student">Student sign in</Link>
          <Link href="/study-tools">Browse events</Link>
        </div>
      </section>
    </main>
  );
}
