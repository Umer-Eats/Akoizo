'use client';
import { Check, Mail, Send } from 'lucide-react';
import { eventTables } from './event-tile';
import { useLoop } from './landing-clips';
import { RankBadge } from './rank-badge';
import { RANK_NAMES } from '@/lib/competitive-rating';
import { eventSlotLabel, slotForEvent, slotsForDivision } from '@/lib/event-slots';
import { eventsForDivision } from '@/lib/events';
import { partnerLimit, TEAM_SIZE } from '@/lib/teams';
import './teams.css';

const ev = (symbol: string) => eventTables.C.find((e) => e.symbol === symbol)!;

/* Coaches: students join with the school password */

const joiners = ['Maya L.', 'Dev K.', 'Priya S.', 'Sam T.', 'Jo R.', 'Alex M.'];

export function RosterClip() {
  const [ref, step] = useLoop(12, 600);
  const shown = Math.min(joiners.length, Math.max(0, step - 2));
  return (
    <div ref={ref} className="clip clip-roster" aria-hidden="true">
      <div className="clip-card">
        <p className="clip-label">Joining password</p>
        <p className="clip-pass">
          {'LAKESIDE-ORBIT-42'.split('').map((c, i) => (
            <span
              key={i}
              data-on={step >= 1 ? '' : undefined}
              style={{ transitionDelay: `${i * 30}ms` }}
            >
              {c}
            </span>
          ))}
        </p>
        <span className="clip-shared" data-on={step >= 2 ? '' : undefined}>
          Shared with your team
        </span>
      </div>
      <div className="clip-card">
        <p className="clip-label clip-row">
          Team roster <b>{shown} joined</b>
        </p>
        <div className="clip-people">
          {joiners.map((n, i) => (
            <span key={n} data-on={i < shown ? '' : undefined}>
              <i>
                {n
                  .split(' ')
                  .map((w) => w[0])
                  .join('')}
              </i>
              {n}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Coaches: a lesson gets assigned to the students who need it */

const picks = [
  ['Dev K.', true],
  ['Priya S.', false],
  ['Sam T.', true],
  ['Jo R.', true],
] as const;

export function AssignClip() {
  const [ref, step] = useLoop(10, 650);
  return (
    <div ref={ref} className="clip clip-assignment" aria-hidden="true">
      <div className="clip-card clip-assign-card" data-sent={step >= 7 ? '' : undefined}>
        <span className="clip-chip" data-slot="green">
          Ci
        </span>
        <span>
          <strong>Unit 2: Ohm&rsquo;s law</strong>
          <em>Circuit Lab · due Friday</em>
        </span>
      </div>
      <div className="clip-card">
        <p className="clip-label">Assign to</p>
        {picks.map(([n, pick], i) => (
          <span key={n} className="clip-pick" data-on={pick && step >= i + 2 ? '' : undefined}>
            <i>{pick && step >= i + 2 && <Check size={12} />}</i>
            {n}
            <em>{pick ? 'below 40%' : '86%'}</em>
          </span>
        ))}
        <span className="clip-assign" data-on={step >= 7 ? '' : undefined}>
          {step >= 7 ? 'Assigned to 3 students' : 'Assign lesson'}
        </span>
      </div>
    </div>
  );
}

/* Coaches: a practice week leading to the tournament */

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const plan = [
  [0, 'Ci', 'green', 'Ohm’s law'],
  [1, 'As', 'purple', 'H–R diagram'],
  [2, 'Ci', 'green', 'Ranked test'],
  [3, 'Th', 'orange', 'Heat engines'],
  [4, 'As', 'purple', 'Checkpoint'],
] as const;

export function WeekClip() {
  const [ref, step] = useLoop(10, 650);
  return (
    <div ref={ref} className="clip clip-week" aria-hidden="true">
      {days.map((d, i) => {
        const item = plan.find((p) => p[0] === i);
        const last = i === 5;
        return (
          <div key={d} className="clip-day" data-last={last ? '' : undefined}>
            <small>{d}</small>
            {item && (
              <span className="clip-slot" data-slot={item[2]} data-on={step > i ? '' : undefined}>
                <b>{item[1]}</b>
                {item[3]}
              </span>
            )}
            {last && (
              <span className="clip-tourney" data-on={step >= 6 ? '' : undefined}>
                Regionals
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* Coaches: accuracy by event, with attendance under it */

const bars = [
  ['Ap', 72],
  ['As', 81],
  ['Ci', 44],
  ['Cb', 90],
  ['Rm', 63],
  ['Th', 58],
] as const;

export function ResultsClip() {
  const [ref, step] = useLoop(10, 500);
  const grow = Math.min(1, step / 4);
  return (
    <div ref={ref} className="clip clip-results" aria-hidden="true">
      <p className="clip-label clip-row">
        Team accuracy by event <b>Last 4 weeks</b>
      </p>
      <div className="clip-cols">
        {bars.map(([sym, v]) => (
          <div key={sym} data-slot={ev(sym).slot} data-low={v < 50 && step >= 5 ? '' : undefined}>
            <span style={{ height: `${v * grow}%` }}>
              <b>{Math.round(v * grow)}%</b>
            </span>
            <small>{sym}</small>
          </div>
        ))}
      </div>
      <div className="clip-attend">
        <small>Attendance</small>
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} data-on={i < step + 2 && i !== 7 ? '' : undefined} />
        ))}
      </div>
    </div>
  );
}

/* Study tools: a binder page writing itself */

const binderLines = [
  ['h', 'Stellar evolution'],
  ['p', 'Mass sets the path: low mass stars end as white dwarfs.'],
  ['k', 'Chandrasekhar limit: 1.4 solar masses'],
  ['p', 'Above about 8 solar masses, a core collapse supernova.'],
  ['k', 'Luminosity scales with radius² and temperature⁴'],
] as const;

export function BinderClip() {
  const [ref, step] = useLoop(10, 600);
  return (
    <div ref={ref} className="clip clip-binder" aria-hidden="true">
      <div className="clip-page clip-page-back" />
      <div className="clip-page">
        <p className="clip-label clip-row">
          Binder · Astronomy <b>page 3</b>
        </p>
        {binderLines.map(([kind, text], i) => (
          <span
            key={text}
            className="clip-line"
            data-kind={kind}
            data-on={step > i ? '' : undefined}
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}

/* Study tools: an event's path from first lesson to tournament day */

const path = ['First lesson', 'Lab notebook', 'Recall streak', 'Past test 82', 'Tournament ready'];

export function PathClip() {
  const [ref, step] = useLoop(9, 700);
  const at = Math.min(path.length - 1, step);
  return (
    <div ref={ref} className="clip clip-path" aria-hidden="true">
      <div className="clip-track">
        <i style={{ width: `${(at / (path.length - 1)) * 100}%` }} />
      </div>
      <div className="clip-stops">
        {path.map((p, i) => (
          <span key={p} data-on={i <= at ? '' : undefined}>
            <b>{i <= at ? <Check size={14} /> : i + 1}</b>
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}

/* Rankings: the ladder from Iron to Radiant */

export function LadderClip() {
  const [ref, step] = useLoop(RANK_NAMES.length + 3, 550);
  const at = Math.min(RANK_NAMES.length - 1, step);
  return (
    <div ref={ref} className="clip clip-ladder" aria-hidden="true">
      {RANK_NAMES.map((name, i) => (
        <span key={name} data-on={i <= at ? '' : undefined} data-now={i === at ? '' : undefined}>
          <RankBadge
            rank={{ name, tier: name === 'Radiant' ? null : 3 }}
            size={i === at ? 64 : 44}
          />
          <small>{name}</small>
        </span>
      ))}
    </div>
  );
}

/* Rankings: a test score turns into points */

export function PointsClip() {
  const [ref, step] = useLoop(10, 420);
  const score = Math.min(82, Math.round((step / 5) * 82));
  return (
    <div ref={ref} className="clip clip-points" aria-hidden="true">
      <div className="clip-card">
        <p className="clip-label">Ranked test · Circuit Lab</p>
        <p className="clip-score">
          {score}
          <small>%</small>
        </p>
      </div>
      <span className="clip-arrow">→</span>
      <div className="clip-card">
        <p className="clip-label">Points earned</p>
        <p className="clip-score clip-plus">
          +{score}
          <small> pts</small>
        </p>
      </div>
    </div>
  );
}

/* Rankings: five placement tests, then a rank */

const placements = [64, 71, 58, 80, 77];

export function PlacementClip() {
  const [ref, step] = useLoop(10, 600);
  const done = Math.min(5, step);
  return (
    <div ref={ref} className="clip clip-placement" aria-hidden="true">
      <div className="clip-pdots">
        {placements.map((s, i) => (
          <span key={i} data-on={i < done ? '' : undefined}>
            <b>{i < done ? s : i + 1}</b>
            <small>Test {i + 1}</small>
          </span>
        ))}
      </div>
      <div className="clip-reveal" data-on={step >= 6 ? '' : undefined}>
        <RankBadge
          rank={step >= 6 ? { name: 'Gold', tier: 2 } : { name: 'Unranked', tier: null }}
          size={72}
        />
        <span>
          <small>Placed</small>
          <strong>Gold 2</strong>
        </span>
      </div>
    </div>
  );
}

/* Mission: three small visuals for the values */

export function PriceClip() {
  const [ref, step] = useLoop(8, 600);
  return (
    <div ref={ref} className="clip clip-price" aria-hidden="true">
      <span className="clip-tag" data-on={step >= 2 ? '' : undefined}>
        <s>Paywalls</s>
        <b>Free</b>
      </span>
      <small>Every lesson, every test, every school</small>
    </div>
  );
}

export function GrowClip() {
  const [ref, step] = useLoop(10, 450);
  const pts = [18, 26, 22, 38, 47, 44, 61, 70, 82];
  const n = Math.min(pts.length, step + 1);
  const d = pts
    .slice(0, n)
    .map((v, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1)) * 280 + 10},${100 - v}`)
    .join(' ');
  return (
    <div ref={ref} className="clip clip-grow" aria-hidden="true">
      <svg viewBox="0 0 300 110">
        <path d={d} className="clip-grow-line" />
        {n > 0 && (
          <circle
            cx={((n - 1) / (pts.length - 1)) * 280 + 10}
            cy={100 - pts[n - 1]}
            r="5"
            className="clip-grow-dot"
          />
        )}
      </svg>
      <small>Mistakes along the way, progress overall</small>
    </div>
  );
}

const schoolDots = [
  [30, 40],
  [80, 22],
  [130, 58],
  [190, 30],
  [240, 64],
  [270, 26],
  [60, 80],
  [170, 86],
];

export function TogetherClip() {
  const [ref, step] = useLoop(10, 450);
  const n = Math.min(schoolDots.length, step + 1);
  return (
    <div ref={ref} className="clip clip-together" aria-hidden="true">
      <svg viewBox="0 0 300 110">
        {schoolDots.slice(1, n).map(([x, y], i) => (
          <line
            key={i}
            x1={schoolDots[i][0]}
            y1={schoolDots[i][1]}
            x2={x}
            y2={y}
            className="clip-net-line"
          />
        ))}
        {schoolDots.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i < n ? 7 : 4}
            className="clip-net-dot"
            data-on={i < n ? '' : undefined}
          />
        ))}
      </svg>
      <small>Schools learning side by side</small>
    </div>
  );
}

/* Contact: the registration email writes itself */

const emailLines = [
  'School: Lakeside High School',
  'City and state: Orlando, Florida',
  'Divisions: B and C',
  'Coach: Ms. Rivera, rivera@school.edu',
];

export function EmailClip({ to }: { to: string }) {
  const [ref, step] = useLoop(emailLines.length + 7, 650);
  const sent = step >= emailLines.length + 3;
  return (
    <div ref={ref} className="clip clip-email" aria-hidden="true">
      <div className="clip-card">
        <p className="clip-mailrow">
          <small>To</small>
          {to}
        </p>
        <p className="clip-mailrow">
          <small>Subject</small>
          Add our school to Akoizo
        </p>
        <div className="clip-mailbody">
          {emailLines.map((l, i) => (
            <span key={l} data-on={step > i ? '' : undefined}>
              {l}
            </span>
          ))}
        </div>
        <span className="clip-send" data-on={sent ? '' : undefined}>
          {sent ? <Check size={15} /> : <Send size={15} />}
          {sent ? 'Sent' : 'Send'}
        </span>
      </div>
      <div className="clip-reply" data-on={step >= emailLines.length + 5 ? '' : undefined}>
        <Mail size={16} />
        <span>
          <strong>Registration Team</strong>
          <em>Your instructor access is ready.</em>
        </span>
      </div>
    </div>
  );
}

/* Instructor login: a sample of the real team sheet, filling itself in */

const sampleStudents = [
  'Alex M.',
  'Dev K.',
  'Jo R.',
  'Maya L.',
  'Nina P.',
  'Priya S.',
  'Sam T.',
  'Theo W.',
];
const sampleEvents = [...eventsForDivision('C')]
  .sort((a, b) => a.name.localeCompare(b.name))
  .slice(0, 7);
// Seats per event, in the order they fill in.
const sampleSeats: Record<string, string[]> = Object.fromEntries(
  sampleEvents.map((e, i) => [
    e.id,
    Array.from(
      { length: partnerLimit(e.id) },
      (_, k) => sampleStudents[(i * 3 + k * 2) % sampleStudents.length],
    ).slice(0, i === 4 ? 1 : partnerLimit(e.id)),
  ]),
);
const fillOrderSeats = sampleEvents.flatMap((e) =>
  sampleSeats[e.id].map((_, k) => [e.id, k] as const),
);
const initials2 = (name: string) => name.slice(0, 2).toUpperCase();

export function TeamSheetPreview() {
  const [ref, step] = useLoop(fillOrderSeats.length + 6, 380);
  const filled = new Set(fillOrderSeats.slice(0, step + 1).map(([id, k]) => `${id}:${k}`));
  const seated = (name: string) =>
    sampleEvents.filter((e) =>
      sampleSeats[e.id].some((n, k) => n === name && filled.has(`${e.id}:${k}`)),
    );
  return (
    <div
      ref={ref}
      className="team-sheet team-sheet-preview"
      aria-label="Sample team sheet"
      role="img"
    >
      <div className="team-sheet-title" aria-hidden="true">
        <strong className="team-sheet-name">Lakeside Varsity</strong>
        <span className="tag">DIVISION C</span>
        <span className="tag">
          {sampleStudents.length} / {TEAM_SIZE} STUDENTS
        </span>
      </div>
      <div className="team-grid-wrap" aria-hidden="true">
        <table className="team-grid team-roster">
          <thead>
            <tr>
              <th scope="col">Student</th>
              <th scope="col">Events</th>
              <th scope="col">Timeslots</th>
            </tr>
          </thead>
          <tbody>
            {sampleStudents.slice(0, 5).map((name) => {
              const mine = seated(name);
              return (
                <tr key={name}>
                  <th scope="row">
                    <span className="team-card">
                      <span className="student-avatar">{initials2(name)}</span>
                      {name}
                    </span>
                  </th>
                  <td className="team-count">{mine.length}</td>
                  <td>
                    <span className="team-dots">
                      {mine.map((e) => (
                        <span
                          key={e.id}
                          className="team-dot"
                          data-slot={slotForEvent(e.id, 'C')?.color ?? 'unassigned'}
                        />
                      ))}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="slot-legend" aria-hidden="true">
        {slotsForDivision('C').map((slot) => (
          <span className="slot-chip" data-slot={slot.color} key={slot.color}>
            {eventSlotLabel(slot)}
          </span>
        ))}
      </div>
      <div className="team-grid-wrap" aria-hidden="true">
        <table className="team-grid team-events">
          <thead>
            <tr>
              <th scope="col">Event</th>
              <th scope="col">Partner 1</th>
              <th scope="col">Partner 2</th>
              <th scope="col">Partner 3</th>
            </tr>
          </thead>
          <tbody>
            {sampleEvents.map((event) => (
              <tr key={event.id} data-slot={slotForEvent(event.id, 'C')?.color ?? 'unassigned'}>
                <th scope="row">{event.name}</th>
                {[0, 1, 2].map((seat) => {
                  if (seat >= partnerLimit(event.id))
                    return <td key={seat} className="team-seat-none" />;
                  const name = filled.has(`${event.id}:${seat}`)
                    ? sampleSeats[event.id][seat]
                    : undefined;
                  return (
                    <td key={seat}>
                      <span className="team-seat" data-empty={!name}>
                        {name ? (
                          <>
                            <span className="student-avatar">{initials2(name)}</span>
                            <span>{name}</span>
                          </>
                        ) : (
                          'Add student'
                        )}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
