'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Friend } from './science-friends';
import { EventSym } from './event-tile';
import type { Division } from '@/lib/events';
import type { WorkRecord } from '@/lib/domain';
import { useAuth, authMessage } from './auth-context';

const average = (records: WorkRecord[]) => {
  const scored = records.filter((record) => record.percentage !== null);
  return scored.length
    ? `${Math.round(scored.reduce((sum, record) => sum + record.percentage!, 0) / scored.length)}%`
    : '—';
};
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const typeName = (type: WorkRecord['type']) =>
  type === 'Practice' ? 'Practice test' : type === 'Lab' ? 'Lab simulation' : type;
const filters = [
  ['All', null],
  ['Lessons', 'Lesson'],
  ['Presentations', 'Presentation'],
  ['Labs', 'Lab'],
  ['Practice tests', 'Practice'],
] as const;

/** Weekly average accuracy of graded work, oldest first. */
function AccuracyOverTime({ records }: { records: WorkRecord[] }) {
  const weeks = new Map<number, number[]>();
  for (const record of records) {
    if (record.percentage === null) continue;
    const date = new Date(record.completedAt);
    if (!Number.isFinite(date.getTime())) continue;
    // Group by local calendar week, including weeks with a clock change.
    const week = Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate() - ((date.getDay() + 6) % 7),
    );
    weeks.set(week, [...(weeks.get(week) ?? []), record.percentage]);
  }
  const points = [...weeks.entries()]
    .sort(([a], [b]) => a - b)
    .slice(-10)
    .map(([week, values]) => ({
      date: new Date(week),
      count: values.length,
      value: values.reduce((sum, v) => sum + v, 0) / values.length,
    }));
  const label = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const latest = points.at(-1);
  const previous = points.at(-2);
  const change = latest && previous ? Math.round(latest.value) - Math.round(previous.value) : 0;
  const x = (p: (typeof points)[number]) =>
    !previous
      ? 210
      : 42 +
        (340 * (p.date.getTime() - points[0].date.getTime())) /
          (latest!.date.getTime() - points[0].date.getTime());
  const y = (v: number) => 114 - v;
  return (
    <section className="o-card o-chart" aria-label="Accuracy over time">
      <p className="o-lbl">Weekly accuracy</p>
      {!latest ? (
        <div className="empty-chart">
          <Friend kind="sprout" />
          <p>Finish a graded activity to see your first score here.</p>
        </div>
      ) : (
        <>
          <div className="trend-head">
            <strong>{Math.round(latest.value)}%</strong>
            <span>Week of {label(latest.date)}</span>
          </div>
          {previous && (
            <p className="trend-change">
              {change
                ? Math.abs(change) +
                  ' percentage ' +
                  (Math.abs(change) === 1 ? 'point' : 'points') +
                  (change > 0 ? ' higher' : ' lower')
                : 'No change'}{' '}
              since {label(previous.date)}
            </p>
          )}
          <svg
            viewBox="0 0 400 145"
            role="img"
            aria-label="Average score by week. Exact results follow."
          >
            {[100, 50, 0].map((v) => (
              <g className="o-grid" key={v}>
                <text x="0" y={y(v) + 4}>
                  {v}%
                </text>
                <line x1="42" y1={y(v)} x2="382" y2={y(v)} />
              </g>
            ))}
            <path d={points.map((p, i) => (i ? 'L' : 'M') + x(p) + ' ' + y(p.value)).join(' ')} />
            {points.map((p) => (
              <circle key={+p.date} cx={x(p)} cy={y(p.value)} r="4">
                <title>{label(p.date) + ', ' + Math.round(p.value) + '%'}</title>
              </circle>
            ))}
            {previous && (
              <text x="42" y="137">
                {label(points[0].date)}
              </text>
            )}
            <text x={x(latest)} y="137" textAnchor={previous ? 'end' : 'middle'}>
              {label(latest.date)}
            </text>
          </svg>
          <details className="weekly-data">
            <summary>Weekly scores ({points.length})</summary>
            {points
              .slice()
              .reverse()
              .map((p) => (
                <div key={+p.date}>
                  <span>
                    {label(p.date)}, {p.date.getUTCFullYear()}
                  </span>
                  <span>{count(p.count, 'submission')}</span>
                  <strong>{Math.round(p.value)}%</strong>
                </div>
              ))}
          </details>
        </>
      )}
    </section>
  );
}

/**
 * Submitted lessons, lab simulations and practice tests of one student: lessons by completion,
 * labs and tests by accuracy. Without `studentId` it shows the signed-in student's own work.
 */
export function StudentWork({
  studentId,
  refreshed,
  split,
  division = 'C',
}: {
  studentId?: string;
  /** Shown beside the summary tiles, as on the student's own progress tab. */
  split?: ReactNode;
  division?: Division;
  /** Changes whenever the dashboard refreshes, so the records reload with it. */
  refreshed?: unknown;
}) {
  const { request } = useAuth();
  const [records, setRecords] = useState<WorkRecord[] | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [filter, setFilter] = useState<WorkRecord['type'] | null>(null);
  useEffect(() => {
    let active = true;
    setError('');
    request<WorkRecord[]>(
      `/api/progress${studentId ? `?studentId=${encodeURIComponent(studentId)}` : ''}`,
    )
      .then((next) => {
        if (active) setRecords(next);
      })
      .catch((error) => {
        if (active) setError(authMessage(error));
      });
    return () => {
      active = false;
    };
  }, [request, studentId, refreshed, retry]);
  const of = (type: WorkRecord['type']) => (records ?? []).filter((record) => record.type === type);
  const lessons = of('Lesson');
  const labs = of('Lab');
  const tests = of('Practice');
  const presentations = of('Presentation');
  const tiles = records && (
    <div className="o-tiles">
      <div className="o-card o-stat">
        <span className="o-lbl">Lessons completed</span>
        <strong>{lessons.length}</strong>
        <small>Checkpoint accuracy {average(lessons)}</small>
      </div>
      <div className="o-card o-stat">
        <span className="o-lbl">Presentations</span>
        <strong>{presentations.length}</strong>
        <small>Activity accuracy {average(presentations)}</small>
      </div>
      <div className="o-card o-stat">
        <span className="o-lbl">Lab accuracy</span>
        <strong>{average(labs)}</strong>
        <small>{count(labs.length, 'lab')} submitted</small>
      </div>
      <div className="o-card o-stat">
        <span className="o-lbl">Practice test accuracy</span>
        <strong>{average(tests)}</strong>
        <small>{count(tests.length, 'attempt')} submitted</small>
      </div>
    </div>
  );
  const shown = (records ?? []).filter((record) => !filter || record.type === filter);
  const table = records && (
    <section className="o-card o-work" aria-label="Submitted work">
      <div className="o-card-head">
        <div>
          <h2>Submitted work.</h2>
          <p className="o-lbl">Lessons · Presentations · Labs · Practice tests</p>
        </div>
        <div className="o-seg" role="group" aria-label="Work to show">
          {filters.map(([label, type]) => (
            <button key={label} aria-pressed={filter === type} onClick={() => setFilter(type)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {shown.length ? (
        <div className="o-table-wrap" role="region" aria-label="Submitted work" tabIndex={0}>
          <table className="o-table">
            <thead>
              <tr>
                <th scope="col">Work</th>
                <th scope="col">Type</th>
                <th scope="col">Event</th>
                <th scope="col">Result</th>
                <th scope="col">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((record) => (
                <tr
                  key={`${record.type}/${record.eventId}/${record.targetId}/${record.completedAt}`}
                >
                  <th scope="row">{record.title}</th>
                  <td>
                    <span className="o-chip">{typeName(record.type)}</span>
                  </td>
                  <td>
                    <span className="o-event">
                      <EventSym division={division} id={record.eventId} />
                      {record.eventName}
                    </span>
                  </td>
                  <td>
                    {record.type === 'Lab'
                      ? `${record.percentage}% accuracy`
                      : record.type === 'Lesson' || record.type === 'Presentation'
                        ? `Completed${record.percentage === null ? '' : ` · ${record.score} / ${record.maxScore} (${record.percentage}%)`}`
                        : `${record.score} / ${record.maxScore} · ${record.percentage ?? 0}%`}
                  </td>
                  <td className="o-muted">
                    <time dateTime={record.completedAt}>
                      {new Date(record.completedAt).toLocaleDateString()}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="o-empty">
          <h3>Nothing submitted yet.</h3>
          <p>
            Lessons appear here when their checkpoint is finished, and labs and practice tests with
            their accuracy.
          </p>
        </div>
      )}
    </section>
  );
  if (error)
    return (
      <div className="empty-state">
        <p role="alert">{error}</p>
        <button className="button button-secondary" onClick={() => setRetry((n) => n + 1)}>
          Try again
        </button>
      </div>
    );
  if (!records) return <p role="status">Loading submitted work…</p>;
  return (
    <div className="o-work-page">
      {split ? (
        <div className="o-split">
          {split}
          <div className="o-col">
            {tiles}
            <AccuracyOverTime records={records} />
          </div>
        </div>
      ) : (
        tiles
      )}
      {table}
    </div>
  );
}
