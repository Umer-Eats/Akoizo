import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { Rankings } from '@/components/rankings';
import { RankClip, RevealOnScroll } from '@/components/landing-clips';
import { LadderClip, PlacementClip, PointsClip } from '@/components/page-clips';
export const metadata = pageMetadata('/rankings');

export default function Page() {
  return (
    <main id="main" className="atlas home-long">
      <RevealOnScroll />
      <section className="home-hero atlas-split">
        <div>
          <small>Science Olympiad</small>
          <h1>
            Every point
            <br />
            <span>is earned.</span>
          </h1>
          <p>
            Ranked tests put every student on the same paper. Climb from Iron to Radiant, and see
            your school stack up against the rest.
          </p>
          <div className="atlas-actions">
            <Link href="/login/student">Take a ranked test</Link>
            <Link href="#board">See the board</Link>
          </div>
        </div>
        <LadderClip />
      </section>

      <Rankings />

      <section className="home-block">
        <header className="home-head">
          <div>
            <small>How ranks work</small>
            <h2>Simple points, honest ranks.</h2>
          </div>
          <p>No hidden formula. Your score on each ranked test is the points you earn.</p>
        </header>
        <div className="page-trio">
          <article>
            <PointsClip />
            <h3>Score equals points</h3>
            <p>Each ranked test is worth up to 100 points, matching your percentage score.</p>
          </article>
          <article>
            <PlacementClip />
            <h3>Five placement tests</h3>
            <p>
              Finish five ranked tests and you are placed on the ladder, then every test moves you.
            </p>
          </article>
          <article>
            <RankClip />
            <h3>Your school climbs too</h3>
            <p>Team points add up, so every student’s test lifts the whole school.</p>
          </article>
        </div>
      </section>

      <section className="home-final">
        <h2>Find your place on the board.</h2>
        <p>Log in and take a ranked test to join.</p>
        <div className="atlas-actions">
          <Link href="/login/student">Student sign in</Link>
          <Link href="/study-tools">Study first</Link>
        </div>
      </section>
    </main>
  );
}
