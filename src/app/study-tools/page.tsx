import { PublicTable } from '@/components/public-table';
import {
  CountStats,
  LabClip,
  LessonClip,
  NotesClip,
  RecallClip,
  RevealOnScroll,
  SchoolStrip,
  TestClip,
} from '@/components/landing-clips';
import { BinderClip, PathClip } from '@/components/page-clips';
import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
export const metadata = pageMetadata('/study-tools');

const bento = [
  {
    size: 'wide',
    title: 'Lessons',
    text: 'Short units with worked examples and a quick check after every idea.',
    clip: <LessonClip />,
  },
  {
    size: 'tall',
    title: 'Binder generator',
    text: 'Turn your notes into tournament ready binder pages.',
    clip: <BinderClip />,
  },
  {
    size: '',
    title: 'Practice tests',
    text: 'Real invitational papers, graded on the key.',
    clip: <TestClip />,
  },
  {
    size: '',
    title: 'Notes',
    text: 'Double brackets link an idea to every event that uses it.',
    clip: <NotesClip />,
  },
  {
    size: 'wide',
    title: 'Virtual labs',
    text: 'Change one variable, watch the result, keep every trial.',
    clip: <LabClip />,
  },
  {
    size: '',
    title: 'Recall',
    text: 'Quick rounds that show what you really remember.',
    clip: <RecallClip />,
  },
];

export default function Page() {
  return (
    <main id="main" className="atlas home-long">
      <RevealOnScroll />
      <header className="home-hero page-hero-row">
        <div>
          <small>Study tools</small>
          <h1>
            Every event,
            <br />
            <span>one study guide.</span>
          </h1>
        </div>
        <div>
          <p>
            Choose your division and open an event to see its lessons, rules, labs and practice
            tests. Everything here is free.
          </p>
          <div className="atlas-actions">
            <Link href="/login/student">Start studying</Link>
            <Link href="#inside">See the tools</Link>
          </div>
        </div>
      </header>

      <section id="catalog">
        <PublicTable catalog />
      </section>

      <CountStats
        stats={[
          [44, 'event courses'],
          [369, 'lessons'],
          [360, 'practice tests'],
          [14501, 'practice questions'],
        ]}
      />

      <section id="inside" className="home-block">
        <header className="home-head">
          <div>
            <small>Inside every guide</small>
            <h2>Six tools that work together.</h2>
          </div>
          <p>Read it, write it down, try it in a lab, then prove it on a real paper.</p>
        </header>
        <div className="page-bento">
          {bento.map((b) => (
            <article key={b.title} className="page-tile" data-size={b.size || undefined}>
              {b.clip}
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </article>
          ))}
        </div>
      </section>

      <SchoolStrip />

      <section className="home-block">
        <header className="home-head">
          <div>
            <small>Your path</small>
            <h2>From first lesson to tournament day.</h2>
          </div>
          <p>Every event guide follows the same rhythm, so you always know the next step.</p>
        </header>
        <PathClip />
      </section>

      <section className="home-final">
        <h2>Pick an event and start tonight.</h2>
        <p>Every event guide is free to open, no account needed.</p>
        <div className="atlas-actions">
          <Link href="/login/student">Start studying</Link>
          <Link href="/mission">Our mission</Link>
        </div>
      </section>
    </main>
  );
}
