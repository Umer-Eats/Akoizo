import Link from 'next/link';
import { CountStats, RevealOnScroll, TeamClip, TestClip } from '@/components/landing-clips';
import { AssignClip, ResultsClip, RosterClip, WeekClip } from '@/components/page-clips';
export const metadata = { title: 'For coaches | Akoizo', alternates: { canonical: '/coaches' } };

const steps = [
  {
    title: 'Build your roster',
    text: 'Share one joining password. Students sign in, land on your team and pick their events. No spreadsheets to keep in sync.',
    clip: <RosterClip />,
  },
  {
    title: 'Assign what each student needs',
    text: 'Choose a lesson, unit or ranked test, then send it only to the students who are behind. Everyone else keeps moving.',
    clip: <AssignClip />,
  },
  {
    title: 'Review results before Saturday',
    text: 'Accuracy by event, attendance and every test score in one view, so the next practice plan writes itself.',
    clip: <ResultsClip />,
  },
];

export default function Coaches() {
  return (
    <main className="atlas home-long" id="main">
      <RevealOnScroll />
      <section className="home-hero page-hero-center">
        <small>For coaches</small>
        <h1>
          What needs work
          <br />
          <span>before Saturday?</span>
        </h1>
        <p>
          See every student on every event, find the gaps early and assign the lesson that closes
          them. Free for every school.
        </p>
        <div className="atlas-actions">
          <Link href="/contact">Add your school</Link>
          <Link href="/login/instructor">Instructor sign in</Link>
        </div>
      </section>

      <section className="page-wide">
        <TeamClip />
      </section>

      <CountStats
        stats={[
          [23, 'Division C events'],
          [369, 'lessons to assign'],
          [360, 'practice tests'],
          [3, 'divisions, A to C'],
        ]}
      />

      <section className="home-block">
        <header className="home-head">
          <div>
            <small>How it works</small>
            <h2>Three steps from roster to results.</h2>
          </div>
          <p>Set up once in an afternoon. After that, every practice starts from real data.</p>
        </header>
        <ol className="page-steps">
          {steps.map((s, i) => (
            <li key={s.title} className="page-step">
              <div>
                <span className="page-num">0{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              {s.clip}
            </li>
          ))}
        </ol>
      </section>

      <section className="home-block">
        <header className="home-head">
          <div>
            <small>Plan the week</small>
            <h2>Every practice points at the tournament.</h2>
          </div>
          <p>
            Line up lessons, checkpoints and ranked tests day by day, so nothing is crammed into
            Friday night.
          </p>
        </header>
        <WeekClip />
      </section>

      <section className="atlas-split home-flip">
        <TestClip />
        <div>
          <small>Real papers</small>
          <h2>Run a practice tournament from your desk.</h2>
          <p>
            Hand out a past invitational test with a timer. Every answer sheet is graded on the key
            the moment it is turned in.
          </p>
        </div>
      </section>

      <section className="home-final">
        <h2>Bring your whole team.</h2>
        <p>Send us your school’s details and we set up instructor access.</p>
        <div className="atlas-actions">
          <Link href="/contact">Add your school</Link>
          <Link href="/login/instructor">Instructor sign in</Link>
        </div>
      </section>
    </main>
  );
}
