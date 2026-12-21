'use client';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, TriangleAlert } from 'lucide-react';
import { useAuth, authMessage } from './auth-context';
import { eventTables } from './event-tile';
import { lessonsForEvent } from '@/lib/lessons-registry';
import type { DashboardData, SchoolCredentials, Student } from '@/lib/domain';
import type { Division } from '@/lib/events';
import type { SchoolAnalytics } from '@/lib/analytics';
import './instructor-home.css';

/* ---- Sections: the tabs of the team dashboard, shared with the side rail ---- */

export const instructorSections = [
  ['overview', 'Overview'],
  ['assignments', 'Assignments'],
  ['ranked', 'Ranked Tests'],
  ['teams', 'Teams'],
  ['analytics', 'Analytics'],
  ['progress', 'Student Progress'],
  ['study', 'Student View'],
] as const;
export type InstructorSection = (typeof instructorSections)[number][0] | 'attendance';
const known = new Set<string>([...instructorSections.map(([id]) => id), 'attendance']);
// Older links named the join password tab.
const aliases: Record<string, InstructorSection> = { school: 'overview' };
const sectionEvent = 'akoizo:instructor-section';

export function sectionFromUrl(): InstructorSection {
  const tab = new URLSearchParams(window.location.search).get('tab') ?? '';
  return aliases[tab] ?? (known.has(tab) ? (tab as InstructorSection) : 'overview');
}
export const sectionHref = (id: InstructorSection) =>
  id === 'overview' ? '/dashboard/instructor' : `/dashboard/instructor?tab=${id}`;

/** Switches the team dashboard to a section and keeps the address bar and rail in step. */
export function openSection(id: InstructorSection) {
  if (window.location.pathname === '/dashboard/instructor')
    window.history.pushState(null, '', sectionHref(id));
  window.dispatchEvent(new CustomEvent(sectionEvent, { detail: id }));
}

export function useInstructorSection(): [InstructorSection, (id: InstructorSection) => void] {
  const [section, setSection] = useState<InstructorSection>('overview');
  useEffect(() => {
    const sync = () => setSection(sectionFromUrl());
    const pick = (e: Event) => setSection((e as CustomEvent<InstructorSection>).detail);
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener(sectionEvent, pick);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(sectionEvent, pick);
    };
  }, []);
  return [section, openSection];
}

/* ---- Shared helpers ---- */

type Go = (section: InstructorSection, studentId?: string) => void;
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
const shortName = (name: string) => {
  const [first, last] = name.split(/\s+/);
  return last ? `${first} ${last[0]}.` : first;
};
const eventInfo = (division: Division, id: string) =>
  eventTables[division].find((e) => e.id === id);
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const pct = (earned: number, possible: number) =>
  possible ? Math.round((earned / possible) * 100) : 0;
const slotOrder = ['pink', 'yellow', 'purple', 'blue', 'green', 'orange'];

function Card({
  label,
  title,
  action,
  className = '',
  children,
}: {
  label: string;
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`ih-card ${className}`}>
      <header className="ih-head">
        <div>
          <p className="ih-label">{label}</p>
          <h3>{title}</h3>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
function GoButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="ih-go" onClick={onClick}>
      {children} <ArrowRight size={14} aria-hidden="true" />
    </button>
  );
}

/* ---- Team grid: every student against the events they picked, shaded by lessons done ---- */

type Cell = { student: Student; division: Division; eventId: string; done: number; total: number };

function TeamGrid({ data, go }: { data: DashboardData; go: Go }) {
  const selections = useMemo(() => data.selections ?? {}, [data.selections]);
  const students = useMemo(
    () => [...data.students].sort((a, b) => a.displayName.localeCompare(b.displayName)),
    [data.students],
  );
  const columns = useMemo(() => {
    const seen = new Map<string, { division: Division; id: string; count: number }>();
    for (const s of students)
      for (const id of selections[s.id] ?? []) {
        const key = `${s.division}:${id}`;
        const entry = seen.get(key) ?? { division: s.division, id, count: 0 };
        entry.count++;
        seen.set(key, entry);
      }
    const bySlot = (a: { division: Division; id: string }, b: { division: Division; id: string }) =>
      slotOrder.indexOf(eventInfo(a.division, a.id)!.slot) -
      slotOrder.indexOf(eventInfo(b.division, b.id)!.slot);
    // Every picked event, most picked first within each timeslot.
    return [...seen.values()]
      .filter((c) => eventInfo(c.division, c.id))
      .sort((a, b) => bySlot(a, b) || b.count - a.count);
  }, [students, selections]);

  const cell = (s: Student, division: Division, id: string): Cell | null => {
    if (s.division !== division || !(selections[s.id] ?? []).includes(id)) return null;
    const total = lessonsForEvent(id, division)?.lessons.length ?? 0;
    const done = data.progress[s.id]?.find((p) => p.eventId === id)?.lessons ?? 0;
    return { student: s, division, eventId: id, done: Math.min(done, total), total };
  };
  // The furthest-behind pick on the team: fewest lessons done, among events that have lessons.
  const gap = students
    .flatMap((s) => (selections[s.id] ?? []).map((id) => cell(s, s.division, id)))
    .filter((c): c is Cell => !!c && c.total > 0)
    .sort((a, b) => a.done / a.total - b.done / b.total)[0];
  // Two picked events in one timeslot: the student can't sit both.
  const clashes = (s: Student) => {
    const slots = (selections[s.id] ?? []).map((id) => eventInfo(s.division, id)?.slot);
    return slots.some((slot, i) => slot && slot !== 'unassigned' && slots.indexOf(slot) !== i);
  };

  return (
    <Card
      label="Team grid · lessons done"
      title="Who studies what"
      className="ih-wide"
      action={<GoButton onClick={() => go('teams')}>Build teams</GoButton>}
    >
      {!columns.length ? (
        <p className="ih-empty">
          Students pick their events on their own dashboard. Their picks fill this grid.
        </p>
      ) : (
        <div className="ih-team">
          <div className="ih-grid-scroll ih-scroll" tabIndex={0} aria-label="Team grid, scrolls">
            <div
              className="ih-grid"
              style={{
                gridTemplateColumns: `minmax(92px, 130px) repeat(${columns.length}, minmax(28px, 1fr))`,
              }}
            >
              <span className="ih-grid-corner" />
              {columns.map((c) => {
                const e = eventInfo(c.division, c.id)!;
                return (
                  <span
                    key={`${c.division}:${c.id}`}
                    className="ih-grid-head"
                    data-slot={e.slot}
                    title={e.name}
                  >
                    {e.symbol}
                  </span>
                );
              })}
              {students.map((s) => [
                <button
                  type="button"
                  key={s.id}
                  className="ih-grid-name"
                  onClick={() => go('progress', s.id)}
                >
                  {shortName(s.displayName)}
                  {clashes(s) && (
                    <TriangleAlert size={12} aria-label="Two events in one timeslot" />
                  )}
                </button>,
                ...columns.map((c) => {
                  const v = cell(s, c.division, c.id);
                  const e = eventInfo(c.division, c.id)!;
                  const level = !v
                    ? undefined
                    : v.total && v.done >= v.total
                      ? 'done'
                      : v.done
                        ? 'some'
                        : 'picked';
                  const label = v
                    ? `${s.displayName}, ${e.name}: ${v.total ? `${v.done} of ${v.total} lessons` : 'picked'}`
                    : `${s.displayName} did not pick ${e.name}`;
                  return (
                    <i
                      key={`${s.id}:${c.division}:${c.id}`}
                      className="ih-cell"
                      data-slot={e.slot}
                      data-level={level}
                      data-gap={
                        gap && v && gap.student.id === s.id && gap.eventId === c.id ? '' : undefined
                      }
                      title={label}
                      aria-label={label}
                      role="img"
                    />
                  );
                }),
              ])}
            </div>
          </div>
          {gap && (
            <div className="ih-gap">
              <p className="ih-label">Furthest behind</p>
              <strong>
                {shortName(gap.student.displayName)} · {eventInfo(gap.division, gap.eventId)!.name}
              </strong>
              <span>
                {gap.done} of {gap.total} lessons done
              </span>
              <button type="button" className="ih-primary" onClick={() => go('assignments')}>
                Assign work
              </button>
              <GoButton onClick={() => go('progress', gap.student.id)}>
                Open {shortName(gap.student.displayName)}
              </GoButton>
            </div>
          )}
        </div>
      )}
      {columns.length > 0 && (
        <p className="ih-key" aria-hidden="true">
          <i data-level="picked" /> Picked <i data-level="some" /> Started <i data-level="done" />{' '}
          All lessons done
        </p>
      )}
    </Card>
  );
}

/* ---- Join card: the real campus password and who has joined ---- */

function JoinCard({ data, go }: { data: DashboardData; go: Go }) {
  const { credentials: initial, clearCredentials, request } = useAuth();
  const [credentials, setCredentials] = useState<SchoolCredentials | null>(initial);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  async function show() {
    setBusy(true);
    setError('');
    try {
      setCredentials(await request<SchoolCredentials>('/api/school/password', { method: 'POST' }));
      clearCredentials();
    } catch (e) {
      setError(authMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(credentials!.joiningPassword);
      setCopied(true);
    } catch {
      setError('Select the password and copy it.');
    }
  }
  const people = [...data.students].sort((a, b) => a.displayName.localeCompare(b.displayName));
  return (
    <Card label="Joining password" title="Bring students in">
      {credentials ? (
        <div className="ih-pass">
          <code aria-label="Student joining password">{credentials.joiningPassword}</code>
          <button type="button" className="ih-primary" onClick={copy}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      ) : (
        <button type="button" className="ih-reveal" disabled={busy} onClick={show}>
          {busy ? 'Opening…' : 'Show student joining password'}
        </button>
      )}
      <p className="ih-note">Every instructor at your campus shares this password and roster.</p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <p className="ih-label ih-row">
        Team roster <b>{people.length} joined</b>
      </p>
      {people.length ? (
        <div className="ih-people ih-scroll" tabIndex={0} aria-label="Team roster, scrolls">
          {people.map((s) => (
            <button type="button" key={s.id} onClick={() => go('progress', s.id)}>
              <i>{initials(s.displayName)}</i>
              {shortName(s.displayName)}
            </button>
          ))}
        </div>
      ) : (
        <p className="ih-empty">Students appear here as soon as they join.</p>
      )}
    </Card>
  );
}

/* ---- The week: real assignments due each day ---- */

type DayItem = { eventId: string; division: Division; title: string; total: number; done: number };

function WeekPlan({ data, go }: { data: DashboardData; go: Go }) {
  const start = today();
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const open = data.assignments.filter((a) => !a.completedAt);
  const overdue = open.filter((a) => a.due < start);
  const group = (iso: string) => {
    const items = new Map<string, DayItem>();
    for (const a of data.assignments.filter((x) => x.due === iso)) {
      const title =
        a.study?.title ?? a.testTitle ?? (a.type === 'Ranked' ? 'Ranked test' : `${a.type} test`);
      const key = `${a.division}:${a.eventId}:${title}`;
      const item = items.get(key) ?? {
        eventId: a.eventId,
        division: a.division,
        title,
        total: 0,
        done: 0,
      };
      item.total++;
      if (a.completedAt) item.done++;
      items.set(key, item);
    }
    return [...items.values()];
  };
  return (
    <Card
      label={`The week · ${open.length} open`}
      title="What is due"
      className="ih-full"
      action={
        <span className="ih-head-actions">
          {overdue.length > 0 && <span className="ih-flag">{overdue.length} overdue</span>}
          <GoButton onClick={() => go('assignments')}>Assign work</GoButton>
        </span>
      }
    >
      <div className="ih-week">
        {days.map((iso, i) => {
          const items = group(iso);
          const date = new Date(`${iso}T12:00:00`);
          return (
            <div key={iso} className="ih-day" data-today={i === 0 ? '' : undefined}>
              <small>
                {i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })}
                <span>{date.getDate()}</span>
              </small>
              {items.map((item) => {
                const e = eventInfo(item.division, item.eventId);
                return (
                  <button
                    type="button"
                    key={item.division + item.eventId + item.title}
                    className="ih-slot"
                    data-slot={e?.slot ?? 'unassigned'}
                    onClick={() => go('assignments')}
                    title={`${e?.name ?? item.eventId}: ${item.title}`}
                  >
                    <b>{e?.symbol ?? '?'}</b>
                    <span>{item.title}</span>
                    <em>
                      {item.done} of {item.total} done
                    </em>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ---- Accuracy by event, from graded tests ---- */

type EventScore = {
  division: Division;
  id: string;
  earned: number;
  possible: number;
  tests: number;
};

function AccuracyBars({ go }: { go: Go }) {
  const { request } = useAuth();
  const [data, setData] = useState<SchoolAnalytics | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    request<SchoolAnalytics>('/api/analytics')
      .then((d) => live && setData(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [request]);
  const since = addDays(today(), -28);
  const recent = data?.attempts.filter((a) => a.completedAt.slice(0, 10) >= since) ?? [];
  const attempts = recent.length ? recent : (data?.attempts ?? []);
  const byEvent = new Map<string, EventScore>();
  for (const a of attempts) {
    const key = `${a.division}:${a.eventId}`;
    const row = byEvent.get(key) ?? {
      division: a.division,
      id: a.eventId,
      earned: 0,
      possible: 0,
      tests: 0,
    };
    row.earned += a.overall.earned;
    row.possible += a.overall.possible;
    row.tests++;
    byEvent.set(key, row);
  }
  const bars = [...byEvent.values()]
    .filter((r) => r.possible > 0 && eventInfo(r.division, r.id))
    .sort((a, b) => b.tests - a.tests)
    .slice(0, 8);
  const lowest = [...bars].sort((a, b) => a.earned / a.possible - b.earned / b.possible)[0];
  return (
    <Card
      label={`Accuracy by event · ${recent.length ? 'last 4 weeks' : 'all time'}`}
      title="Where tests go wrong"
      className="ih-wide"
      action={<GoButton onClick={() => go('analytics')}>Analytics</GoButton>}
    >
      {!data ? (
        <p className="ih-empty">
          {failed ? 'Analytics did not load. Try Refresh.' : 'Gathering test results…'}
        </p>
      ) : !bars.length ? (
        <p className="ih-empty">
          Accuracy shows here once students finish practice or ranked tests.
        </p>
      ) : (
        <>
          <div
            className="ih-bars"
            style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}
          >
            {bars.map((r) => {
              const e = eventInfo(r.division, r.id)!;
              const value = pct(r.earned, r.possible);
              return (
                <div
                  key={`${r.division}:${r.id}`}
                  data-slot={e.slot}
                  data-low={lowest === r && value < 70 ? '' : undefined}
                  title={`${e.name}: ${value}% across ${r.tests} tests`}
                >
                  <span style={{ height: `${Math.max(value, 4)}%` }}>
                    <b>{value}%</b>
                  </span>
                  <small>{e.symbol}</small>
                </div>
              );
            })}
          </div>
          <p className="ih-note">
            {attempts.length} graded {attempts.length === 1 ? 'test' : 'tests'}. Written answers
            waiting for review are left out.
          </p>
        </>
      )}
    </Card>
  );
}

/* ---- Students who need a nudge ---- */

function NeedsAttention({ data, go }: { data: DashboardData; go: Go }) {
  const start = today();
  const rows = data.students
    .map((s) => {
      const late = data.assignments.filter(
        (a) => a.studentId === s.id && !a.completedAt && a.due < start,
      ).length;
      const picks = (data.selections ?? {})[s.id]?.length ?? 0;
      const reason = late
        ? `${late} overdue ${late === 1 ? 'assignment' : 'assignments'}`
        : !picks
          ? 'No events picked yet'
          : '';
      return { s, late, reason };
    })
    .filter((r) => r.reason)
    .sort((a, b) => b.late - a.late || a.s.displayName.localeCompare(b.s.displayName));
  return (
    <Card label={`Needs attention · ${rows.length}`} title="Check in with">
      {!rows.length ? (
        <p className="ih-empty">
          Everyone is on track: nothing is overdue and every student has picked events.
        </p>
      ) : (
        <div className="ih-list ih-scroll" tabIndex={0} aria-label="Students to check in with, scrolls">
          {rows.map(({ s, reason, late }) => (
            <button type="button" key={s.id} onClick={() => go('progress', s.id)}>
              <i>{initials(s.displayName)}</i>
              <span>
                <strong>{s.displayName}</strong>
                <em data-late={late ? '' : undefined}>{reason}</em>
              </span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}

/** The team dashboard's first tab: the home page's scenes, running on the team's own data. */
export function InstructorOverview({ data, go }: { data: DashboardData; go: Go }) {
  return (
    <div className="ih">
      <TeamGrid data={data} go={go} />
      <JoinCard data={data} go={go} />
      <WeekPlan data={data} go={go} />
      <AccuracyBars go={go} />
      <NeedsAttention data={data} go={go} />
    </div>
  );
}

/** Stat cards in the student dashboard's style, for the whole team. */
export function InstructorStats({ data }: { data: DashboardData }) {
  const total = data.assignments.length;
  const done = data.assignments.filter((a) => a.completedAt).length;
  const points = data.students.reduce((sum, s) => sum + s.points, 0);
  const items = [
    ['Students', data.students.length.toLocaleString('en-US')],
    ['Open assignments', (total - done).toLocaleString('en-US')],
    ['Assignments done', total ? `${pct(done, total)}%` : '0%'],
    ['Team points', points.toLocaleString('en-US')],
  ];
  return (
    <div className="stat-grid">
      {items.map(([name, value]) => (
        <div className="stat-card" key={name}>
          <span>{name}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
