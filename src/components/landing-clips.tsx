'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Barlow_Condensed,
  Crimson_Pro,
  EB_Garamond,
  Libre_Baskerville,
  Libre_Caslon_Text,
  Oswald,
} from 'next/font/google';
import { eventTables } from './event-tile';

const garamond = EB_Garamond({ subsets: ['latin'], weight: '600' });
const caslon = Libre_Caslon_Text({ subsets: ['latin'], weight: '700' });
const crimson = Crimson_Pro({ subsets: ['latin'], weight: '700' });
const baskerville = Libre_Baskerville({ subsets: ['latin'], weight: '700' });
const barlow = Barlow_Condensed({ subsets: ['latin'], weight: '800' });
const oswald = Oswald({ subsets: ['latin'], weight: '600' });

/** Steps through 0..steps-1 every `ms`, only while on screen and while motion is on. */
export function useLoop(steps: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(steps - 1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = () =>
      document.documentElement.dataset.motion === 'off' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer: number | undefined;
    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = undefined;
    };
    const start = () => {
      if (timer || still()) return;
      setStep(0);
      timer = window.setInterval(() => setStep((s) => (s + 1) % steps), ms);
    };
    const seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    seen.observe(el);
    return () => {
      stop();
      seen.disconnect();
    };
  }, [steps, ms]);
  return [ref, step] as const;
}

/* School strip */

// Logos from Wikimedia Commons and English Wikipedia, rendered to small PNGs in public/schools.
// `full` logos already contain the school's name, so they show alone.
const schools = [
  { name: 'Yale', word: 'Yale', font: garamond, ink: '#00356b', logo: 'yale', w: 114 },
  { name: 'MIT', logo: 'mit', w: 232, full: true },
  { name: 'Princeton', logo: 'princeton', w: 419, full: true },
  { name: 'University of South Florida', logo: 'usf', w: 708, full: true },
  { name: 'Columbia', word: 'Columbia', font: caslon, ink: '#0f2a53', logo: 'columbia', w: 92 },
  {
    name: 'UC Berkeley',
    word: 'Berkeley',
    font: baskerville,
    ink: '#003262',
    logo: 'berkeley',
    w: 120,
  },
  { name: 'Brown', word: 'Brown', font: crimson, ink: '#4e3629', logo: 'brown', w: 83 },
  {
    name: 'University of Michigan',
    word: 'MICHIGAN',
    font: barlow,
    ink: '#00274c',
    logo: 'michigan',
    w: 166,
  },
  { name: 'NC State', word: 'NC STATE', font: oswald, ink: '#cc0000', logo: 'ncstate', w: 101 },
  { name: 'Buffalo State', logo: 'buffalostate', w: 590, full: true },
];

export function SchoolStrip() {
  const row = schools.map((s) => (
    <span
      key={s.name}
      className="clip-school"
      data-full={s.full ? '' : undefined}
      data-logo={s.logo}
      style={{ color: s.ink }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/schools/${s.logo}.png`} alt="" width={s.w} height={120} loading="lazy" />
      {s.word && <span className={s.font?.className}>{s.word}</span>}
    </span>
  ));
  return (
    <section className="clip-strip" aria-labelledby="schools-title">
      <p id="schools-title" className="clip-label">
        Real past tests from invitationals hosted at
      </p>
      <ul className="sr-only">
        {schools.map((s) => (
          <li key={s.name}>{s.name}</li>
        ))}
      </ul>
      <div className="clip-strip-window" aria-hidden="true">
        <div className="clip-strip-track">
          {row}
          {row}
        </div>
      </div>
    </section>
  );
}

/* 1. The table fills in over a season */

const fillOrder = [
  ['ap', 2],
  ['cb', 2],
  ['as', 1],
  ['dd', 1],
  ['ci', 2],
  ['fo', 1],
  ['rm', 1],
  ['as', 2],
  ['pm', 1],
  ['ed', 1],
  ['bo', 1],
  ['wq', 1],
  ['th', 1],
  ['dg', 1],
] as const;

export function TableClip() {
  const steps = fillOrder.length + 6;
  const [ref, step] = useLoop(steps, 520);
  const level = new Map<string, number>();
  fillOrder.slice(0, Math.min(step + 1, fillOrder.length)).forEach(([id, l]) => level.set(id, l));
  const tiles = eventTables.C.slice(0, 17);
  const last = fillOrder[Math.min(step, fillOrder.length - 1)][0];
  return (
    <div ref={ref} className="clip clip-table" aria-hidden="true">
      <div className="clip-pt">
        {tiles.map((e) => {
          const l = level.get(e.symbol.toLowerCase()) ?? 0;
          return (
            <span
              key={e.id}
              className="clip-t"
              data-slot={e.slot}
              data-level={l}
              data-now={e.symbol.toLowerCase() === last && step < fillOrder.length ? '' : undefined}
            >
              <small>{e.number}</small>
              {e.symbol}
            </span>
          );
        })}
      </div>
      <div className="clip-scrub">
        <span>Sept</span>
        <div>
          <b
            style={{
              width: `${(Math.min(step, fillOrder.length - 1) / (fillOrder.length - 1)) * 100}%`,
            }}
          />
        </div>
        <span>Regionals</span>
      </div>
      <div className="clip-toast" data-show={step >= 3 && step < 9 ? '' : undefined}>
        <span className="clip-chip" data-slot="purple">
          As
        </span>
        <span>
          Unit 4 checkpoint<em>+12% mastery</em>
        </span>
      </div>
      <div
        className="clip-toast clip-toast-low"
        data-show={step >= 7 && step < 14 ? '' : undefined}
      >
        <span className="clip-chip" data-slot="green">
          Ci
        </span>
        <span>
          Past test scored 82<em>MIT Invitational</em>
        </span>
      </div>
    </div>
  );
}

/* 2. A quick check gets answered */

export function LessonClip() {
  const [ref, step] = useLoop(9, 700);
  const pct = step >= 5 ? 64 : 60;
  return (
    <div ref={ref} className="clip clip-lesson" aria-hidden="true">
      <div className="clip-card">
        <p className="clip-label">Astronomy · Unit 3</p>
        <h4>Stellar evolution</h4>
        <p className="clip-text">
          A star&rsquo;s <mark data-on={step >= 1 ? '' : undefined}>mass</mark> shapes its whole
          life.
        </p>
        <p className="clip-q">Which star lives longest?</p>
        <span className="clip-opt">10 solar masses</span>
        <span className="clip-opt" data-ok={step >= 4 ? '' : undefined}>
          0.5 solar masses <b>✓</b>
        </span>
        <span className="clip-opt">3 solar masses</span>
        <svg className="clip-cursor" data-at={step >= 2 ? 'b' : 'a'} viewBox="0 0 24 24">
          <path d="M4 2l16 9-7 2-3 7z" />
        </svg>
      </div>
      <div className="clip-card clip-ring">
        <svg viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="32" className="clip-ring-bg" />
          <circle
            cx="40"
            cy="40"
            r="32"
            className="clip-ring-fg"
            strokeDasharray={`${(pct / 100) * 201} 201`}
          />
        </svg>
        <strong>{pct}%</strong>
        <span>Mastery</span>
        <em data-on={step >= 5 ? '' : undefined}>+4% today</em>
      </div>
    </div>
  );
}

/* 3. A note links itself */

const typed = 'Massive stars end in a [[supernova]] and leave a neutron star.';

export function NotesClip() {
  const [ref, step] = useLoop(typed.length + 14, 75);
  const shown = typed.slice(0, step);
  const done = shown.includes(']]');
  const [before, rest = ''] = shown.split('[[');
  const [word, after = ''] = rest.split(']]');
  return (
    <div ref={ref} className="clip clip-notes" aria-hidden="true">
      <div className="clip-card">
        <p className="clip-label">My notes · Astronomy</p>
        <p className="clip-text clip-typed">
          {before}
          {shown.includes('[[') &&
            (done ? (
              <span className="clip-link">{word}</span>
            ) : (
              <span className="clip-raw">[[{word}</span>
            ))}
          {after}
          <i className="clip-caret" />
        </p>
      </div>
      <div className="clip-card clip-graph" data-on={done ? '' : undefined}>
        <p className="clip-label">Linked in</p>
        {[
          ['purple', 'As', 'Stellar evolution'],
          ['orange', 'Th', 'Thermodynamics'],
          ['blue', 'Rm', 'Rocks and Minerals'],
        ].map(([slot, sym, name], i) => (
          <span key={sym} className="clip-node" style={{ transitionDelay: `${i * 160}ms` }}>
            <span className="clip-chip" data-slot={slot}>
              {sym}
            </span>
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

/* 4. An answer sheet gets graded */

const answers = [0, 2, 1, 3, 1, 0];
const key = [0, 2, 3, 3, 1, 0];

export function TestClip() {
  const [ref, step] = useLoop(18, 420);
  const filled = Math.min(step, 6);
  const graded = step >= 8;
  const score = graded ? Math.min(82, Math.round(((step - 8) / 4) * 82)) : 0;
  return (
    <div ref={ref} className="clip clip-test" aria-hidden="true">
      <div className="clip-card">
        <p className="clip-label clip-row">
          Answer sheet <b>{`24:${String(18 - Math.min(step, 17)).padStart(2, '0')}`}</b>
        </p>
        <div className="clip-bubbles">
          {answers.map((a, q) => (
            <span key={q} className="clip-brow">
              <small>{q + 1}</small>
              {[0, 1, 2, 3].map((c) => (
                <i
                  key={c}
                  data-state={
                    q < filled && c === a
                      ? graded
                        ? a === key[q]
                          ? 'right'
                          : 'wrong'
                        : 'filled'
                      : undefined
                  }
                />
              ))}
            </span>
          ))}
        </div>
      </div>
      <div className="clip-card">
        <p className="clip-label">MIT Invitational</p>
        <p className="clip-score">
          {score}
          <small> / 100</small>
        </p>
        <div className="clip-bars">
          {[30, 45, 38, 60, 66].map((h, i) => (
            <i key={i} style={{ height: `${h}%` }} />
          ))}
          <i className="clip-bar-new" style={{ height: step >= 12 ? '82%' : '0%' }} />
        </div>
      </div>
    </div>
  );
}

/* 5. The team grid finds a gap */

const roster = ['Maya L.', 'Dev K.', 'Priya S.', 'Sam T.'];
const teamEvents = ['ap', 'dd', 'cb', 'as', 'bo', 'ci', 'wq', 'dp', 'th'];
const levels = [
  [2, 1, 2, 2, 1, 2, 1, 2, 1],
  [1, 2, 1, 2, 2, 0, 2, 1, 2],
  [2, 1, 2, 1, 2, 2, 1, 2, 1],
  [1, 2, 1, 1, 2, 1, 2, 1, 2],
];

export function TeamClip() {
  const cells = roster.length * teamEvents.length;
  const [ref, step] = useLoop(cells / 2 + 10, 260);
  const shown = Math.min(step * 2, cells);
  const found = step * 2 >= cells + 2;
  const events = teamEvents.map((id) => eventTables.C.find((e) => e.symbol.toLowerCase() === id)!);
  return (
    <div ref={ref} className="clip clip-team" aria-hidden="true">
      <div
        className="clip-grid"
        style={{ gridTemplateColumns: `64px repeat(${events.length}, 1fr)` }}
      >
        <span />
        {events.map((e) => (
          <span key={e.id} className="clip-grid-head" data-slot={e.slot}>
            {e.symbol}
          </span>
        ))}
        {roster.map((name, r) => [
          <span key={name} className="clip-grid-name">
            {name}
          </span>,
          ...events.map((e, c) => {
            const i = r * events.length + c;
            return (
              <i
                key={name + e.id}
                className="clip-cell"
                data-slot={e.slot}
                data-level={i < shown ? levels[r][c] : undefined}
                data-gap={found && levels[r][c] === 0 ? '' : undefined}
              />
            );
          }),
        ])}
      </div>
      <div className="clip-gap" data-on={found ? '' : undefined}>
        <div className="clip-card">
          <p className="clip-label">Gap found</p>
          <strong>Dev K. · Circuit Lab</strong>
          <span>18% · Regionals in 3 weeks</span>
        </div>
        <span className="clip-assign">Assign Unit 2: Ohm&rsquo;s law</span>
      </div>
    </div>
  );
}

/* Inverse square figure, shared by the lab clip and the lesson reel */

export function InverseSquare({ r, slider = false }: { r: number; slider?: boolean }) {
  const x = 60 + r * 80;
  const h = 22 * r;
  const flux = Math.round(100 / (r * r));
  return (
    <div className="clip-inv">
      <svg viewBox="0 0 320 150" aria-hidden="true">
        <circle cx="34" cy="75" r="16" className="clip-inv-glow" />
        <circle cx="34" cy="75" r="6" className="clip-inv-star" />
        {[-1, -0.5, 0, 0.5, 1].map((k) => (
          <line key={k} x1="34" y1="75" x2="310" y2={75 + k * 66} className="clip-inv-ray" />
        ))}
        {[1, 2, 3].map((d) => (
          <line
            key={d}
            x1={60 + d * 80}
            y1="140"
            x2={60 + d * 80}
            y2="146"
            className="clip-inv-tick"
          />
        ))}
        <rect
          x={x - 3}
          y={75 - h}
          width="6"
          height={h * 2}
          rx="2"
          className="clip-inv-plate"
          style={{ transition: 'all 0.5s ease' }}
        />
      </svg>
      <div className="clip-inv-read">
        <span>
          Distance <b>{r.toFixed(1)}r</b>
        </span>
        <span>
          Area <b>{(r * r).toFixed(1)}A</b>
        </span>
        <span>
          Flux <b>{flux}%</b>
        </span>
      </div>
      {slider && (
        <div className="clip-slider">
          <i style={{ left: `${((r - 1) / 2) * 100}%` }} />
        </div>
      )}
    </div>
  );
}

export function LabClip() {
  const [ref, step] = useLoop(16, 450);
  const r = 1 + (step < 8 ? step : 16 - step) / 4;
  return (
    <div ref={ref} className="clip clip-lab" aria-hidden="true">
      <div className="clip-card">
        <p className="clip-label clip-row">
          Virtual lab <b>Astronomy</b>
        </p>
        <InverseSquare r={r} slider />
      </div>
      <div className="clip-card clip-hypo">
        <p className="clip-label">Your prediction</p>
        <p className="clip-text">Doubling the distance cuts the flux to a quarter.</p>
        <span className="clip-verdict" data-on={step >= 4 && step <= 12 ? '' : undefined}>
          Confirmed at 2.0r
        </span>
      </div>
    </div>
  );
}

/* Recall cards that flip and build a streak */

const cards = [
  ['What powers a main sequence star?', 'Hydrogen fusing into helium in the core.'],
  ['Which star lives longest?', 'The least massive one. It burns fuel slowly.'],
  ['What is left after a low mass star dies?', 'A white dwarf.'],
];

export function RecallClip() {
  const [ref, step] = useLoop(12, 700);
  const card = Math.floor(step / 4);
  const flipped = step % 4 >= 2;
  return (
    <div ref={ref} className="clip clip-recall" aria-hidden="true">
      <div className="clip-stack">
        {cards.map(([q, a], i) => (
          <div
            key={q}
            className="clip-flash"
            data-pos={i < card ? 'gone' : i === card ? 'top' : 'under'}
            data-flip={i === card && flipped ? '' : undefined}
          >
            <div>
              <small>Card {i + 1} of 3</small>
              {q}
            </div>
            <div>
              <small>Answer</small>
              {a}
            </div>
          </div>
        ))}
      </div>
      <div className="clip-streak">
        {cards.map((_, i) => (
          <i key={i} data-on={i < card || (i === card && step % 4 === 3) ? '' : undefined} />
        ))}
        <span>{card + (step % 4 === 3 ? 1 : 0)} in a row</span>
      </div>
    </div>
  );
}

/* A leaderboard where your team climbs */

const teams = [
  ['Lakeside', 'Pl'],
  ['Ridgeview', 'Rv'],
  ['North Park', 'Np'],
  ['Your team', 'Yt'],
  ['Westbrook', 'Wb'],
];
const boards = [
  [0, 1, 2, 3, 4],
  [0, 1, 3, 2, 4],
  [0, 3, 1, 2, 4],
];
const scores = [
  [412, 398, 377, 361, 340],
  [414, 401, 379, 382, 341],
  [418, 403, 380, 409, 344],
];

export function RankClip() {
  const [ref, step] = useLoop(9, 900);
  const phase = Math.min(2, Math.floor(step / 3));
  const order = boards[phase];
  return (
    <div ref={ref} className="clip clip-rank" aria-hidden="true">
      <p className="clip-label clip-row">
        Division C rankings <b>This week</b>
      </p>
      <div className="clip-board" style={{ height: teams.length * 46 }}>
        {teams.map(([name, sym], t) => {
          const place = order.indexOf(t);
          return (
            <div
              key={name}
              className="clip-team-row"
              data-you={t === 3 ? '' : undefined}
              style={{ transform: `translateY(${place * 46}px)` }}
            >
              <em>{place + 1}</em>
              <span className="clip-chip" data-slot={t === 3 ? 'blue' : 'grey'}>
                {sym}
              </span>
              <strong>{name}</strong>
              <b>{scores[phase][t]}</b>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Numbers that count up once when they scroll into view */

export function CountStats({ stats }: { stats: [number, string][] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      document.documentElement.dataset.motion === 'off' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    let frame = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 1400);
          setT(p);
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        setT(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} className="clip-stats">
      {stats.map(([n, label]) => (
        <div key={label}>
          <strong>{Math.round(n * (1 - Math.pow(1 - t, 3))).toLocaleString('en-US')}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

/* Small progress cards that drift in around the hero table */

const floats = [
  { slot: 'purple', sym: 'As', title: 'Checkpoint passed', note: 'Astronomy, 7 of 7', at: 'a' },
  { slot: 'green', sym: 'Ci', title: 'Past test scored 82', note: 'MIT Invitational', at: 'b' },
  { slot: 'orange', sym: 'Th', title: 'Five day streak', note: 'Thermodynamics', at: 'c' },
];

export function HeroFloats() {
  const [ref, step] = useLoop(12, 800);
  return (
    <div ref={ref} className="clip-floats" aria-hidden="true">
      {floats.map((f, i) => (
        <div
          key={f.title}
          className="clip-float"
          data-at={f.at}
          data-show={step >= i * 2 + 1 && step < i * 2 + 8 ? '' : undefined}
        >
          <span className="clip-chip" data-slot={f.slot}>
            {f.sym}
          </span>
          <span>
            {f.title}
            <em>{f.note}</em>
          </span>
        </div>
      ))}
    </div>
  );
}

/** Fades each section up as it scrolls in. Content stays visible without JavaScript. */
export function RevealOnScroll() {
  useEffect(() => {
    const items = [...document.querySelectorAll<HTMLElement>('.home-long > :not(.home-hero)')];
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = '';
            seen.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -12% 0px' },
    );
    items.forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.dataset.reveal = '';
        seen.observe(el);
      }
    });
    return () => seen.disconnect();
  }, []);
  return null;
}
