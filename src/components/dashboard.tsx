'use client';
import { EventSym, EventTile } from '@/components/event-tile';
import { Friend } from './science-friends';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SidebarToggle } from './sidebar-toggle';
import Link from 'next/link';
import { useStudyLayer } from './notes-store';
import { eventSlotLabel, slotForEvent, slotsForDivision } from '@/lib/event-slots';
import {
  BookOpen,
  FileText,
  Trophy,
  Layers,
  Zap,
  FolderOpen,
  Video,
  GraduationCap,
  FlaskConical,
  FileCheck2,
  ScrollText,
  Presentation,
  Search,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Users,
  RefreshCw,
  Copy,
  Check,
  Table,
  ChartColumn,
  Eye,
} from 'lucide-react';
import {
  elementaryManualUrl,
  eventsForDivision,
  eventFocus,
  toolCatalog,
  type Division,
  type ScienceEvent,
} from '@/lib/events';
import { eventToolIds, rulesForEvent } from '@/lib/event-rules';
import {
  dateInZone,
  type Assignment,
  type DashboardData,
  type EventProgress,
  type Profile,
  type SchoolCredentials,
  type Stats,
  type Student,
} from '@/lib/domain';
import { useAuth, authMessage } from './auth-context';
import { PracticeLibrary } from './practice';
import { LessonsView } from './lessons';
import { PresentationsView } from './presentations';
import { lessonsForEvent } from '@/lib/lessons-registry';
import { PracticeReviews } from './practice-reviews';
import { InstructorAssignments } from './instructor-assignments';
import { DivisionCLabs } from './division-c-labs';
import { labsForEvent } from '@/lib/division-c-labs';
import { studyLabel } from '@/lib/lesson-labels';
import { AssignmentEditor } from './assignment-editor';
import { CheatSheets } from './cheatsheets';
import { Binders } from './binders';
import { BuildTools } from './build-tools';
import { RankedTestList } from './ranked';
import { InstructorRanked } from './instructor-ranked';
import { InstructorTeams } from './instructor-teams';
import { InstructorAnalytics } from './instructor-analytics';
import { NameEditor } from './name-editor';
import { StudentWork } from './student-work';
import { AttendanceWorkspace } from './attendance';
import { TeacherDivisionPicker, useTeacherDivision } from './study-mode';
const icons = {
  book: BookOpen,
  file: FileText,
  trophy: Trophy,
  layers: Layers,
  bolt: Zap,
  folder: FolderOpen,
  video: Video,
  'graduation-cap': GraduationCap,
  flask: FlaskConical,
  'file-check': FileCheck2,
  scroll: ScrollText,
  presentation: Presentation,
};

function useDashboard() {
  const { request, profile } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const revision = ++version.current;
    setLoading(true);
    setError('');
    try {
      const next = await request<DashboardData>('/api/dashboard');
      if (version.current === revision) setData(next);
    } catch (error) {
      if (version.current === revision) setError(authMessage(error));
    } finally {
      if (version.current === revision) setLoading(false);
    }
  }, [request]);
  useEffect(() => {
    void refresh();
    return () => {
      version.current++;
    };
  }, [refresh, profile?.id, profile?.division]);
  useEffect(() => {
    const focus = () => {
      void refresh();
    };
    window.addEventListener('focus', focus);
    return () => window.removeEventListener('focus', focus);
  }, [refresh]);
  return {
    data:
      data?.profile.id === profile?.id && data?.profile.division === profile?.division
        ? data
        : null,
    error,
    loading,
    refresh,
  };
}
function LoadState({ error, retry }: { error: string; retry: () => void }) {
  return (
    <main id="main" className="page-container">
      <div className="empty-state">
        {error ? (
          <>
            <h1>Couldn’t load your dashboard.</h1>
            <p role="alert">{error}</p>
            <button className="button button-primary" onClick={retry}>
              Try again
            </button>
          </>
        ) : (
          <p role="status">Loading your school…</p>
        )}
      </div>
    </main>
  );
}
function StatsGrid({ stats }: { stats: Stats }) {
  return (
    <div className="stat-grid">
      {(
        [
          ['lessons', 'Lessons completed', 'Your learning progress'],
          ['practice', 'Practice tests', 'Completed tests'],
          ['ranked', 'Ranked tests', 'Completed tests'],
          ['points', 'Total points', 'Earned through ranked tests'],
        ] as const
      ).map(([key, name, hint]) => (
        <div className="stat-card" key={key} title={hint}>
          <span>{name}</span>
          <strong>{stats[key].toLocaleString('en-US')}</strong>

        </div>
      ))}
    </div>
  );
}
function RefreshButton({ loading, refresh }: { loading: boolean; refresh: () => void }) {
  return (
    <button className="button button-small button-glass" onClick={refresh} disabled={loading}>
      <RefreshCw size={15} />
      {loading ? 'Refreshing…' : 'Refresh'}
    </button>
  );
}
function FeatureNavigation({
  division,
  event,
  activeTool,
}: {
  division: Division;
  event: ScienceEvent;
  activeTool?: string;
}) {
  const available = new Set(eventToolIds(division, event));
  return (
    <nav className="event-feature-nav" aria-label="Event features">
      {toolCatalog
        .filter((tool) => available.has(tool.id))
        .map((tool) => {
          const Icon = icons[tool.icon];
          return (
            <Link
              className="event-feature-link"
              aria-current={activeTool === tool.id ? 'page' : undefined}
              href={`/dashboard/student/events/${event.id}/${tool.id}`}
              key={tool.id}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{tool.name}</span>
            </Link>
          );
        })}
    </nav>
  );
}
function RulesPanel({ division, event }: { division: Division; event: ScienceEvent }) {
  const rules = rulesForEvent(division, event);
  return (
    <div className="rules-panel-content">
      <iframe
        className="rules-embed"
        src={`${rules.sectionUrl}#view=FitH`}
        title={`Division ${division} rules for ${event.name}`}
      />
      <div className="rules-links">
        <a className="text-link" href={rules.sectionUrl} target="_blank" rel="noreferrer">
          Open Event PDF
        </a>
        <a className="text-link" href={rules.sourceUrl} target="_blank" rel="noreferrer">
          Complete Division {division} Rulebook
        </a>
      </div>
    </div>
  );
}
function EventCatalog({
  division,
  teacher = false,
  lessonsOnly = false,
}: {
  division: Division;
  teacher?: boolean;
  lessonsOnly?: boolean;
}) {
  const { request } = useAuth();
  const [selected, setSelected] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    // Instructors browse every event; competition selections belong to students.
    if (teacher) {
      setSelected([]);
      setReady(true);
      return;
    }
    setReady(false);
    request<string[]>(`/api/event-selections?division=${division}`)
      .then((ids) => {
        if (active) {
          setSelected(ids);
          setReady(true);
          setError('');
        }
      })
      .catch((error) => {
        if (active) setError(authMessage(error));
      });
    return () => {
      active = false;
    };
  }, [request, division, retry, teacher]);
  async function toggle(id: string, checked: boolean) {
    if (pending || !ready) return;
    setPending(true);
    setError('');
    try {
      setSelected(
        await request<string[]>('/api/event-selections', {
          method: 'PATCH',
          body: JSON.stringify({ division, eventId: id, selected: checked }),
        }),
      );
      window.dispatchEvent(new Event('akoizo:selections'));
    } catch (error) {
      setError(authMessage(error));
    } finally {
      setPending(false);
    }
  }
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [slotFilter, setSlotFilter] = useState('All');
  const events = eventsForDivision(division);
  const [subject, setSubject] = useState('');
  if (lessonsOnly) {
    if (error)
      return (
        <button className="button" onClick={() => setRetry((n) => n + 1)}>
          Reload lessons
        </button>
      );
    if (!ready) return <p role="status">Loading lessons…</p>;
    const choices = events.filter((e) => lessonsForEvent(e.id, division));
    const mine = choices.filter((e) => selected.includes(e.id));
    const rest = choices.filter((e) => !selected.includes(e.id));
    const active = choices.find((e) => e.id === subject) ?? mine[0] ?? choices[0];
    const course = active && lessonsForEvent(active.id, division);
    if (!course) return <p>No lessons available for Division {division} yet.</p>;
    const needle = query.trim().toLowerCase();
    const units = course.units
      .map((unit, index) => ({
        unit,
        index,
        lessons: unit.lessonIds
          .map((id, i) => ({ id, i, item: course.lessons.find((l) => l.id === id) }))
          .filter(({ item }) => item && item.title.toLowerCase().includes(needle)),
      }))
      .filter((group) => group.lessons.length);
    const picker = (list: typeof choices) =>
      list.map((e) => (
        <button
          key={e.id}
          type="button"
          aria-pressed={e.id === active.id}
          onClick={() => setSubject(e.id)}
        >
          <EventTile division={division} id={e.id} decorative />
          <span>{e.name}</span>
        </button>
      ));
    return (
      <div className="orbit-browse orbit-lessons">
        <aside className="orbit-filters" aria-label="Choose an event">
          <label className="search-field">
            <span className="sr-only">Search lessons</span>
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lessons"
            />
          </label>
          {mine.length > 0 && (
            <>
              <h3>My events</h3>
              <nav className="orbit-event-list">{picker(mine)}</nav>
            </>
          )}
          <h3>{mine.length ? 'Other events' : 'Events'}</h3>
          <nav className="orbit-event-list">{picker(rest)}</nav>
        </aside>
        <section className="orbit-lesson-main" aria-labelledby="orbit-lesson-title">
          <header className="orbit-lesson-head">
            <EventTile division={division} id={active.id} />
            <div>
              <h2 id="orbit-lesson-title">{active.name}</h2>
              <p>
                {course.lessons.length} lessons in {course.units.length} units
              </p>
            </div>
            <Link className="bloom-go" href={`/dashboard/student/events/${active.id}/lessons`}>
              Open course <ChevronRight size={16} />
            </Link>
          </header>
          {units.map(({ unit, index, lessons }) => (
            <section className="orbit-unit" key={unit.id}>
              <h3>
                <small>Unit {index + 1}</small>
                {unit.title}
              </h3>
              <div className="orbit-cards">
                {lessons.map(({ id, i, item }) => (
                  <Link
                    key={id}
                    href={`/dashboard/student/events/${active.id}/lessons?lesson=${encodeURIComponent(id)}`}
                  >
                    <small>
                      Lesson {index + 1}.{i + 1}
                    </small>
                    <strong>{item!.title}</strong>
                    <span>
                      {item!.durationMin} min <ChevronRight size={16} />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
          {!units.length && (
            <p className="orbit-none">
              No lessons match “{query}”.{' '}
              <button className="text-link" onClick={() => setQuery('')}>
                Clear search
              </button>
            </p>
          )}
        </section>
      </div>
    );
  }
  const matches = events
    .filter(
      (event) =>
        `${event.name} ${event.category}`.toLowerCase().includes(query.toLowerCase()) &&
        (type === 'All' || event.type === type) &&
        (slotFilter === 'All' || slotForEvent(event.id, division)?.color === slotFilter),
    )
    .sort((a, b) => Number(selected.includes(b.id)) - Number(selected.includes(a.id)));
  return (
    <>
      <div className="orbit-browse">
        <aside className="orbit-filters" aria-labelledby="event-catalog">
          <h2 id="event-catalog">Event catalog</h2>
          <label className="search-field">
            <span className="sr-only">Search events</span>
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find an event or subject"
            />
          </label>
          <label className="event-type-filter">
            Event type
            <select aria-label="Event type" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="All">All types</option>
              {['Study', 'Build', 'Lab', 'Skill'].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <h3>Timeslot</h3>
          <div className="slot-legend" role="group" aria-label="Filter by timeslot">
            <button
              className="slot-chip"
              data-slot="unassigned"
              aria-pressed={slotFilter === 'All'}
              onClick={() => setSlotFilter('All')}
            >
              All timeslots
            </button>
            {slotsForDivision(division).map((slot) => (
              <button
                className="slot-chip"
                data-slot={slot.color}
                key={slot.color}
                aria-pressed={slotFilter === slot.color}
                onClick={() => setSlotFilter(slotFilter === slot.color ? 'All' : slot.color)}
              >
                {eventSlotLabel(slot)}
              </button>
            ))}
          </div>
          <p className="selection-summary" role="status">
            {teacher
              ? `Open any event to see lessons, practice, and generators exactly as Division ${division} students do.`
              : pending
                ? 'Saving your events…'
                : !ready
                  ? 'Selections unavailable until loaded.'
                  : `${selected.length} competition event${selected.length === 1 ? '' : 's'} selected.`}
          </p>
        </aside>
        <div className="orbit-browse-main">
          {error && (
            <p className="form-error" role="alert">
              {error}{' '}
              {!ready && (
                <button className="text-link" onClick={() => setRetry((value) => value + 1)}>
                  Retry selections
                </button>
              )}
            </p>
          )}
          <div className="event-grid" data-division={division}>
            {matches.map((event) => {
              const slot = slotForEvent(event.id, division);
              const checked = selected.includes(event.id);
              return (
                <article
                  className="event-card selectable-event"
                  data-slot={slot?.color ?? 'unassigned'}
                  data-selected={checked}
                  key={event.id}
                >
                  <Link
                    className="event-card-link"
                    href={`/dashboard/student/events/${event.id}/lessons`}
                  >
                    <EventTile division={division} id={event.id} decorative />
                    <div className="catalog-copy">
                      <h3>{event.name}</h3>
                      <span className={division === 'B' && slot ? 'slot-chip' : 'sr-only'}>
                        {slot ? eventSlotLabel(slot) : 'Timeslot not assigned'}
                      </span>
                      <div className="event-card-footer">
                        <span>
                          {event.type}
                          {event.special ? ' (Special)' : ''}
                        </span>
                      </div>
                    </div>
                  </Link>
                  {!teacher && (
                    <label className="event-selection">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!ready || pending}
                        onChange={(e) => void toggle(event.id, e.target.checked)}
                        aria-label={`Compete in ${event.name}`}
                      />
                    </label>
                  )}
                </article>
              );
            })}
          </div>
          {!matches.length && (
            <div className="empty-state">
              <h3>No matching events.</h3>
              <button
                className="text-link"
                onClick={() => {
                  setQuery('');
                  setType('All');
                  setSlotFilter('All');
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          <p className="source-note">
            {division === 'A' ? (
              <>
                Events follow your{' '}
                <a href={elementaryManualUrl} target="_blank" rel="noreferrer">
                  2027 Florida Elementary manual
                </a>
                . Special event availability depends on your tournament.
              </>
            ) : (
              <>
                Events follow the{' '}
                <a
                  href={`https://www.soinc.org/events/2027-division-${division.toLowerCase()}-events`}
                  target="_blank"
                  rel="noreferrer"
                >
                  official 2027 Division {division} slate
                </a>
                .
              </>
            )}{' '}
            Every event has its own rules aware tools.
          </p>
        </div>
      </div>
    </>
  );
}
function assignmentHref(assignment: Assignment) {
  const base = `/dashboard/student/events/${assignment.eventId}`;
  if (assignment.study) {
    const { kind, targetId } = assignment.study;
    const query = encodeURIComponent(targetId);
    if (kind === 'Presentation') return `${base}/presentation?lesson=${query}`;
    return kind === 'Lab'
      ? `${base}/lab-practice?lab=${query}`
      : `${base}/lessons?${kind === 'Unit' ? 'unit' : 'lesson'}=${query}`;
  }
  const tool = assignment.type === 'Practice' ? 'practice-tests' : 'ranked-tests';
  return `${base}/${tool}${assignment.testId ? `/${encodeURIComponent(assignment.testId)}` : ''}`;
}

function AssignmentList({
  assignments,
  division,
  remove,
  pending,
  onEdited,
}: {
  assignments: Assignment[];
  division?: Division;
  remove?: (id: string) => void;
  pending?: string;
  /** Instructors can edit pending work; called after a change is saved. */
  onEdited?: () => Promise<void>;
}) {
  const today = dateInZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [editing, setEditing] = useState('');
  if (!assignments.length)
    return (
      <div className="empty-state">
        <Clock3 size={26} />
        <h3>No assignments yet.</h3>
        <p>
          {remove
            ? 'Open the Assignments tab to assign practice tests, lessons, units, or labs.'
            : 'Assignments from your instructor will appear here.'}
        </p>
      </div>
    );
  return (
    <div className="assignment-list" role="region" aria-label="Assignment list" tabIndex={0}>
      {assignments.map((assignment) => (
        <article className="assignment-row" key={assignment.id}>
          <EventTile division={assignment.division} id={assignment.eventId} decorative />
          <div>
            <h3>{assignment.eventName}</h3>
            <p>
              {remove ? `${assignment.studentName} · ` : ''}Division {assignment.division} ·
              {assignment.ranked
                ? ` Ranked test: ${assignment.testTitle} · `
                : assignment.study
                  ? ` ${assignment.study.kind}: ${studyLabel(lessonsForEvent(assignment.eventId, assignment.division), assignment.study.kind, assignment.study.targetId, assignment.study.title)} · `
                  : assignment.testId
                    ? ' Assigned converted test · '
                    : ` Complete any 1 ${assignment.type.toLowerCase()} test · `}
              Due <time dateTime={assignment.due}>{assignment.due}</time>
            </p>
            {assignment.testId && !assignment.ranked && (
              <small>Specific test ID: {assignment.testId}</small>
            )}
            {division && division !== assignment.division && (
              <small>
                Assigned in Division {assignment.division}. Switch to that division to open this
                event.
              </small>
            )}
          </div>
          <span className="tag">
            {assignment.completedAt
              ? 'COMPLETED'
              : assignment.due < today
                ? 'OVERDUE'
                : assignment.type.toUpperCase()}
          </span>
          {assignment.ranked && remove ? null : remove && !assignment.completedAt ? (
            <>
              {onEdited && editing !== assignment.id && (
                <button
                  disabled={!!pending}
                  onClick={() => setEditing(assignment.id)}
                  aria-label={`Edit ${assignment.eventName} ${assignment.type.toLowerCase()} assignment`}
                >
                  Edit
                </button>
              )}
              <button
                disabled={!!pending}
                onClick={() => remove(assignment.id)}
                aria-label={`Remove ${assignment.eventName} ${assignment.type.toLowerCase()} assignment`}
              >
                {pending === assignment.id ? 'Removing…' : 'Remove'}
              </button>
              {onEdited && editing === assignment.id && (
                <AssignmentEditor
                  target={{
                    ids: [assignment.id],
                    division: assignment.division,
                    eventId: assignment.eventId,
                    eventName: assignment.eventName,
                    due: assignment.due,
                    study: assignment.study,
                    testId: assignment.testId,
                  }}
                  onCancel={() => setEditing('')}
                  onSaved={async () => {
                    await onEdited();
                    setEditing('');
                  }}
                />
              )}
            </>
          ) : division === assignment.division && !assignment.completedAt ? (
            <Link className="text-link" href={assignmentHref(assignment)}>
              {assignment.study
                ? `Open ${assignment.study.kind.toLowerCase()}`
                : assignment.testId
                  ? 'Open test'
                  : 'Open event'}
            </Link>
          ) : null}
        </article>
      ))}
    </div>
  );
}
function MyEvents({ division, progress }: { division: Division; progress: EventProgress[] }) {
  const { request } = useAuth();
  const [ids, setIds] = useState<string[] | null>(null);
  useEffect(() => {
    let active = true;
    const load = () =>
      request<string[]>(`/api/event-selections?division=${division}`)
        .then((next) => active && setIds(next))
        .catch(() => active && setIds([]));
    load();
    window.addEventListener('akoizo:selections', load);
    return () => {
      active = false;
      window.removeEventListener('akoizo:selections', load);
    };
  }, [request, division]);
  const events = eventsForDivision(division).filter((event) => ids?.includes(event.id));
  return (
    <section className="orbit-mine" aria-labelledby="my-events-title">
      <header>
        <h2 id="my-events-title">My events</h2>
        <a className="text-link" href="#event-catalog">
          All events →
        </a>
      </header>
      {ids === null ? (
        <p role="status">Loading your events…</p>
      ) : events.length ? (
        <div className="orbit-mine-rows" role="region" aria-label="My event results" tabIndex={0}>
          <span aria-hidden="true">Event</span>
          <span aria-hidden="true">Lessons</span>
          <span aria-hidden="true">Practice</span>
          <span aria-hidden="true">Points</span>
          {events.map((event) => {
            const stats = progress.find((item) => item.eventId === event.id);
            const total = lessonsForEvent(event.id, division)?.lessons.length;
            return (
              <Link key={event.id} href={`/dashboard/student/events/${event.id}/lessons`}>
                <span>
                  <EventTile division={division} id={event.id} decorative />
                  <strong>{event.name}</strong>
                </span>
                <span>
                  {stats?.lessons ?? 0}
                  {total ? ` of ${total}` : ''}
                  {!!total && (
                    <progress
                      className="mine-progress"
                      aria-label={event.name + ' lessons completed'}
                      value={Math.min(total, stats?.lessons ?? 0)}
                      max={total}
                    />
                  )}
                </span>
                <span>{stats?.practice ?? 0}</span>
                <span>{stats?.points ?? 0}</span>
              </Link>
            );
          })}
        </div>
      ) : (
        <p>Select events below to pin them here.</p>
      )}
    </section>
  );
}
function useSelections(division: Division) {
  const { request } = useAuth();
  const [ids, setIds] = useState<string[] | null>(null);
  useEffect(() => {
    let active = true;
    const load = () =>
      request<string[]>(`/api/event-selections?division=${division}`)
        .then((next) => active && setIds(next))
        .catch(() => active && setIds([]));
    load();
    window.addEventListener('akoizo:selections', load);
    return () => {
      active = false;
      window.removeEventListener('akoizo:selections', load);
    };
  }, [request, division]);
  return ids;
}
/** Every step counts: lessons, practice, ranked tests and points for each event. */
function EventSteps({ division, progress }: { division: Division; progress: EventProgress[] }) {
  const ids = useSelections(division);
  const [all, setAll] = useState(false);
  const events = eventsForDivision(division);
  const shown = all ? events : events.filter((event) => ids?.includes(event.id));
  return (
    <section className="o-card o-steps" aria-labelledby="event-steps-title">
      <div className="o-card-head">
        <div>
          <h2 id="event-steps-title">Progress by event</h2>
          <p className="o-lbl">Division {division}</p>
        </div>
        <div className="o-seg" role="group" aria-label="Events to show">
          <button aria-pressed={!all} onClick={() => setAll(false)}>
            My events
          </button>
          <button aria-pressed={all} onClick={() => setAll(true)}>
            All {events.length}
          </button>
        </div>
      </div>
      <div className="o-table-wrap" role="region" aria-label="Event progress" tabIndex={0}>
        <table className="o-table">
          <thead>
            <tr>
              <th scope="col">Event</th>
              <th scope="col">Lessons</th>
              <th scope="col">Practice</th>
              <th scope="col">Ranked</th>
              <th scope="col">Points</th>
            </tr>
          </thead>
          <tbody>
            {!shown.length && (
              <tr>
                <td colSpan={5}>
                  {ids === null
                    ? 'Loading events…'
                    : 'Choose an event in Study space or view all events.'}
                </td>
              </tr>
            )}
            {shown.map((event) => {
              const stats = progress.find((item) => item.eventId === event.id);
              const total = lessonsForEvent(event.id, division)?.lessons.length ?? 0;
              const done = Math.min(stats?.lessons ?? 0, total || Infinity);
              return (
                <tr key={event.id}>
                  <th scope="row">
                    <Link
                      className="o-event"
                      href={`/dashboard/student/events/${event.id}/lessons`}
                    >
                      <EventSym division={division} id={event.id} />
                      {event.name}
                    </Link>
                  </th>
                  <td>
                    <span className="o-progress">
                      <span
                        className="o-bar"
                        data-slot={slotForEvent(event.id, division)?.color ?? 'unassigned'}
                      >
                        <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
                      </span>
                      {total ? `${done}/${total}` : (stats?.lessons ?? 0)}
                    </span>
                  </td>
                  <td>{stats?.practice ?? 0}</td>
                  <td>{stats?.ranked ?? 0}</td>
                  <td>
                    <b>{stats?.points ?? 0}</b>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function ProgressTable({ progress }: { progress: EventProgress[] }) {
  return (
    <div className="table-wrap" role="region" aria-label="Event progress" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">EVENT</th>
            <th scope="col">LESSONS COMPLETED</th>
            <th scope="col">PRACTICE TESTS</th>
            <th scope="col">RANKED TESTS</th>
            <th scope="col">POINTS</th>
          </tr>
        </thead>
        <tbody>
          {progress.map((event) => (
            <tr key={event.eventId}>
              <th scope="row">{event.eventName}</th>
              <td>{event.lessons}</td>
              <td>{event.practice}</td>
              <td>{event.ranked}</td>
              <td>{event.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function workTitle(item: Assignment) {
  return (
    item.study?.title ||
    item.testTitle ||
    (item.ranked ? 'Ranked test' : item.study?.kind || 'Practice test')
  );
}
function dueDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });
}
export function StudentDashboard() {
  const { profile, request, refreshProfile } = useAuth();
  const { data, error, loading, refresh } = useDashboard();
  const [tab, setTab] = useState('study');
  useEffect(() => {
    if (!data) return;
    const catalog = () => {
      setTab('study');
      requestAnimationFrame(() =>
        document.getElementById('event-catalog')?.scrollIntoView({ block: 'start' }),
      );
    };
    if (location.hash === '#event-catalog') catalog();
    window.addEventListener('akoizo:catalog', catalog);
    return () => window.removeEventListener('akoizo:catalog', catalog);
  }, [!!data]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  async function changeDivision(division: string) {
    setSaving(true);
    setSaveError('');
    try {
      await request<Profile>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ division }),
      });
      await refreshProfile();
    } catch (error) {
      setSaveError(authMessage(error));
    } finally {
      setSaving(false);
    }
  }
  if (!data) return <LoadState error={error} retry={refresh} />;
  const division = profile!.division!;
  const pendingWork = data.assignments
    .filter((item) => !item.completedAt && item.division === division)
    .sort((x, y) => x.due.localeCompare(y.due));
  const next = pendingWork[0];
  return (
    <main id="main" className="page-container live-dashboard drift">
      <div className="dashboard-heading o-top">
        <div>
          <h1>Hi, {profile!.displayName.split(' ')[0]}</h1>

        </div>
        <div className="dashboard-actions">
          <label className="division-control">
            Your division
            <select
              aria-label="Your division"
              value={division}
              disabled={saving}
              onChange={(e) => changeDivision(e.target.value)}
            >
              {(['A', 'B', 'C'] as const).map((value) => (
                <option key={value} value={value}>
                  Division {value}
                </option>
              ))}
            </select>
          </label>
          <RefreshButton loading={loading} refresh={refresh} />
        </div>
      </div>
      {(error || saveError) && (
        <p className="form-error" role="alert">
          {error || saveError}
        </p>
      )}
      <StatsGrid stats={data.stats} />
      <div className="tabs dashboard-tabs o-seg" aria-label="Student dashboard view">
        {[
          ['study', 'Study space'],
          ['lessons', 'Lessons'],
          ['assignments', `Assignments · ${data.assignments.filter((a) => !a.completedAt).length}`],
          ['progress', 'My progress'],
        ].map(([id, name]) => (
          <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 'lessons' && <EventCatalog key={division} division={division} lessonsOnly />}
      {tab === 'study' && (
        <div className="drift-layout">
          <aside className="drift-summary">
            <section>
              <h2>Assignments</h2>
              {pendingWork.slice(0, 3).map((item) => (
                <Link key={item.id} href={assignmentHref(item)}>
                  <EventTile division={division} id={item.eventId} />
                  <span className="work-copy">
                    <strong>{workTitle(item)}</strong>
                    <time dateTime={item.due}>Due {dueDate(item.due)}</time>
                  </span>
                </Link>
              ))}
              {!next && <p>All caught up.</p>}
              <button className="text-link" onClick={() => setTab('assignments')}>
                All assignments →
              </button>
            </section>
          </aside>
          <div className="drift-catalog">
            <section className="drift-next">
              {next && <EventTile division={division} id={next.eventId} />}
              <div>
                <h2>{next ? workTitle(next) : 'Choose an event'}</h2>
                {next && <time dateTime={next.due}>Due {dueDate(next.due)}</time>}
              </div>
              <Link className="bloom-go" href={next ? assignmentHref(next) : '#event-catalog'}>
                {next ? 'Open assignment' : 'Browse events'} →
              </Link>
              <Friend kind="planet" />
            </section>
            <MyEvents division={division} progress={data.progress[profile!.id] || []} />
          </div>
        </div>
      )}
      {tab === 'study' && <EventCatalog key={profile!.id + division} division={division} />}
      {tab === 'assignments' && (
        <>
          <div className="dashboard-section-title">
            <h2>Assignments</h2>
          </div>
          <AssignmentList assignments={data.assignments} division={division} />
<details><summary>How to finish</summary><p>Submit each assigned lesson, lab or test. For a unit, submit every lesson.</p></details>
        </>
      )}
      {tab === 'progress' && (
        <>
          <StudentWork
            key={profile!.id}
            division={division}
            split={<EventSteps division={division} progress={data.progress[profile!.id] || []} />}
          />
        </>
      )}
    </main>
  );
}
export function SchoolPanel() {
  const { profile, credentials: initial, clearCredentials, request } = useAuth();
  const [credentials, setCredentials] = useState<SchoolCredentials | null>(initial);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  async function rotate() {
    setBusy(true);
    setError('');
    setCopied(false);
    try {
      setCredentials(await request<SchoolCredentials>('/api/school/password', { method: 'POST' }));
      clearCredentials();
    } catch (error) {
      setError(authMessage(error));
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(credentials!.joiningPassword);
      setCopied(true);
    } catch {
      setError('Select and copy the password from the field below.');
    }
  }
  return (
    <section className="school-panel">
      <div>
        <span className="eyebrow">YOUR SCHOOL</span>
        <h2>{profile!.schoolCommunityName || profile!.schoolName}</h2>
        {profile!.schoolCommunityName && (
          <p className="source-note">Study group: {profile!.schoolName}</p>
        )}
        <p>Share your school password with students so they can join your roster.</p>
      </div>
      <div className="school-invite">
        {credentials ? (
          <>
            <label>
              Student joining password
              <textarea readOnly value={credentials.joiningPassword} rows={2} />
            </label>
            <p className="source-note">
              All instructors at your campus share this password and roster.
            </p>
            <div className="account-actions">
              <button className="button button-small button-primary" onClick={copy}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Copied' : 'Copy password'}
              </button>
              <button
                className="text-link"
                onClick={() => {
                  setCredentials(null);
                  clearCredentials();
                }}
              >
                I’ve saved it
              </button>
            </div>
          </>
        ) : (
          <>
            <button className="button button-glass" disabled={busy} onClick={rotate}>
              {busy ? 'Loading…' : 'Show student joining password'}
            </button>
            <p className="source-note">
              Shows your campus password. Existing students stay enrolled.
            </p>
          </>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
const instructorTabs = [
  ['school', 'School Code', Copy],
  ['assignments', 'Assignments', FileText],
  ['ranked', 'Ranked Tests', Trophy],
  ['teams', 'Teams', Table],
  ['analytics', 'Analytics', ChartColumn],
  ['attendance', 'Attendance', Check],
  ['progress', 'Student Progress', Users],
  ['study', 'Student View', Eye],
] as const;
type InstructorTab = (typeof instructorTabs)[number][0];
export function InstructorDashboard() {
  const { profile, request } = useAuth();
  const { data, error, loading, refresh } = useDashboard();
  const [tab, setTab] = useState<InstructorTab>('assignments');
  const [studyDivision] = useTeacherDivision();
  // Links back from student tools open the matching tab.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('tab');
    if (instructorTabs.some(([id]) => id === requested)) setTab(requested as InstructorTab);
  }, []);
  const [studentId, setStudentId] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [pending, setPending] = useState('');
  const [removeError, setRemoveError] = useState('');
  async function remove(id: string) {
    setPending(id);
    setRemoveError('');
    try {
      await request(`/api/assignments?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      await refresh();
    } catch (error) {
      setRemoveError(authMessage(error));
    } finally {
      setPending('');
    }
  }
  if (!data) return <LoadState error={error} retry={refresh} />;
  const student = data.students.find((s) => s.id === studentId) || data.students[0];
  const selections = data.selections ?? {};
  const studentQuery = studentSearch.trim().toLowerCase();
  const visibleStudents = studentQuery
    ? data.students.filter(
        (s) =>
          s.displayName.toLowerCase().includes(studentQuery) ||
          (s.email ?? '').toLowerCase().includes(studentQuery),
      )
    : data.students;
  return (
    <main id="main" className="page-container live-dashboard instructor-dashboard">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">
            INSTRUCTOR / {profile!.schoolCommunityName || profile!.schoolName}
          </p>
          <h1>Team dashboard</h1>

        </div>
        <div className="dashboard-actions">
          <span className="tag">{data.students.length} STUDENTS</span>
          <RefreshButton loading={loading} refresh={refresh} />
        </div>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="event-workspace-grid instructor-workspace">
        <SidebarToggle id="instructor-sidebar"/><aside id="instructor-sidebar" className="event-sidebar" aria-labelledby="instructor-toolkit-title">
          <h2 id="instructor-toolkit-title">Instructor toolkit</h2>
          <nav className="event-feature-nav" aria-label="Instructor sections">
            {instructorTabs.map(([id, label, Icon]) => (
              <button
                key={id}
                className="event-feature-link"
                aria-current={tab === id ? 'page' : undefined}
                onClick={() => setTab(id)}
              >
                <Icon strokeWidth={1.6} />
                <span>{label}</span>
                <span className="feature-arrow" aria-hidden="true">
                  ↗
                </span>
              </button>
            ))}
          </nav>
          <p className="event-sidebar-note">
            {tab === 'school' && 'Share this password so students join your roster.'}
            {tab === 'assignments' &&
              'Assign practice tests, lessons, units, and lab simulations by event.'}
            {tab === 'ranked' &&
              'Let Akoizo build a ranked test, assign it by event, and release results.'}
            {tab === 'teams' && 'Name your teams and seat students and partners in each event.'}
            {tab === 'analytics' &&
              'Compare accuracy, progress and points across teams, then open a team.'}
            {tab === 'progress' && 'Review each student’s next steps and event progress.'}
            {tab === 'attendance' &&
              'Plan event days, share attendance codes, and see who is here.'}
            {tab === 'study' &&
              'Open lessons, practice tests, labs, and generators exactly as your students see them.'}
          </p>
        </aside>
        <div className="event-content instructor-content">
          {tab === 'school' && <SchoolPanel />}
          {tab === 'assignments' && (
            <InstructorAssignments
              students={data.students}
              assignments={data.assignments}
              onAssigned={refresh}
            />
          )}
          {tab === 'ranked' && <InstructorRanked students={data.students} onChanged={refresh} />}
          {tab === 'teams' && <InstructorTeams students={data.students} selections={selections} />}
          {tab === 'analytics' && <InstructorAnalytics />}
          {tab === 'attendance' && <AttendanceWorkspace embedded />}
          {tab === 'study' && (
            <>
              <div className="dashboard-section-title teacher-study-title">
                <h2>See what your students see.</h2>
                <TeacherDivisionPicker />
              </div>
              <p className="source-note">
                Lessons, checkpoints, practice tests, labs, and the binder, cheat sheet, and course
                generators open in the student format. Checkpoints and tests are graded so you can
                try them, but nothing you do here is recorded as student work or earns points.
              </p>
              <EventCatalog key={`teacher:${studyDivision}`} division={studyDivision} teacher />
            </>
          )}
          {tab === 'progress' && (
            <>
              <PracticeReviews />
              {!student ? (
                <div className="empty-state">
                  <Users size={32} />
                  <h2>Your team starts here.</h2>
                  <p>
                    Share your school password. Students will appear here after they create an
                    account and join your school.
                  </p>
                </div>
              ) : (
                <>
                  <div className="dashboard-section-title">
                    <h2>Your students.</h2>
                    <span className="tag">{data.students.length} ON ROSTER</span>
                  </div>
                  <div className="event-toolbar">
                    <label className="search-field">
                      <span className="sr-only">Search students</span>
                      <Search size={16} />
                      <input
                        type="search"
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                        placeholder="Search students by name or email"
                      />
                    </label>
                    {studentQuery && (
                      <span className="tag" aria-live="polite">
                        {visibleStudents.length} OF {data.students.length}
                      </span>
                    )}
                  </div>
                  {visibleStudents.length === 0 && (
                    <p className="source-note">No students match “{studentSearch.trim()}”.</p>
                  )}
                  <div className="student-list">
                    {visibleStudents.map((s) => (
                      <button
                        className="student-row"
                        key={s.id}
                        aria-pressed={s.id === student.id}
                        onClick={() => setStudentId(s.id)}
                      >
                        <span className="student-avatar">
                          {s.displayName.slice(0, 2).toUpperCase()}
                        </span>
                        <span>
                          {s.displayName}
                          {s.email && <small>{s.email}</small>}
                          <small>{s.points.toLocaleString('en-US')} points</small>
                        </span>
                        <span className="tag">DIV {s.division}</span>
                      </button>
                    ))}
                  </div>
                  <div className="dashboard-section-title">
                    <h2>{student.displayName}’s progress.</h2>
                  </div>
                  {student.email && (
                    <p className="student-email">
                      Signs in with <a href={`mailto:${student.email}`}>{student.email}</a>
                    </p>
                  )}
                  <StatsGrid stats={student} />
                  <div className="dashboard-section-title">
                    <h2>Change name.</h2>
                    <span className="tag">UPDATES EVERYWHERE</span>
                  </div>
                  <NameEditor
                    key={student.id}
                    member={student}
                    onSaved={() => {
                      // The roster is sorted by name; keep this student selected after it reorders.
                      setStudentId(student.id);
                      return refresh();
                    }}
                  />
                  <div className="dashboard-section-title">
                    <h2>Assigned next steps.</h2>
                    <span className="tag">{student.displayName.toUpperCase()}</span>
                  </div>
                  {removeError && (
                    <p className="form-error" role="alert">
                      {removeError}
                    </p>
                  )}
                  <AssignmentList
                    assignments={data.assignments.filter((a) => a.studentId === student.id)}
                    remove={remove}
                    pending={pending}
                    onEdited={refresh}
                  />
                  <div className="dashboard-section-title">
                    <h2>Progress by event.</h2>
                    <span className="tag">DIVISION {student.division} ONLY</span>
                  </div>
                  <ProgressTable progress={data.progress[student.id] || []} />
                  <StudentWork key={`work:${student.id}`} studentId={student.id} refreshed={data} />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
export function EventView({ eventId, toolId }: { eventId: string; toolId?: string }) {
  const { profile, request } = useAuth();
  const division = profile!.division!;
  const teacher = profile!.role === 'instructor';
  const [eventProgress, setEventProgress] = useState<EventProgress[] | null>(null);
  useEffect(() => {
    if (teacher) return;
    let active = true;
    request<DashboardData>('/api/dashboard')
      .then((data) => active && setEventProgress(data.progress[profile!.id] ?? []))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [request, teacher, profile]);
  const home = teacher ? '/dashboard/instructor?tab=study' : '/dashboard/student';
  const event = eventsForDivision(division).find((event) => event.id === eventId);
  const availableToolIds = event ? eventToolIds(division, event) : [];
  const tool = toolCatalog.find((candidate) => candidate.id === toolId);
  const isAvailable =
    !toolId || availableToolIds.includes(toolId as (typeof availableToolIds)[number]);
  useStudyLayer(
    1,
    event && isAvailable
      ? {
          eventId: event.id,
          eventName: event.name,
          kind: toolId === 'lab-practice' || toolId === 'lab-generator' ? 'lab' : 'tool',
          refId: toolId ?? 'overview',
          label: tool?.name ?? 'Study space',
        }
      : null,
  );
  if (!event || (toolId && (!tool || !isAvailable))) {
    return (
      <main id="main" className="page-container">
        <div className="empty-state">
          <h1>That page isn’t in {teacher ? 'this' : 'your'} division.</h1>
          <p>
            {teacher
              ? `Division ${division} students don’t have this event or tool. Choose another division or event.`
              : `Choose an event from your Division ${division} study space.`}
          </p>
          {teacher && <TeacherDivisionPicker />}
          <Link className="button button-primary" href={home}>
            {teacher ? 'Back to Student View' : 'Back to my events'}
          </Link>
        </div>
      </main>
    );
  }
  const slot = slotForEvent(event.id, division);
  const lessonTotal = lessonsForEvent(event.id, division)?.lessons.length ?? 0;
  const lessonsDone = eventProgress?.find((item) => item.eventId === event.id)?.lessons ?? 0;
  const lessonPct =
    eventProgress && lessonTotal
      ? Math.round((Math.min(lessonsDone, lessonTotal) / lessonTotal) * 100)
      : null;
  const rulePages = toolId === 'rules' ? rulesForEvent(division, event).pageRange : undefined;
  const course =
    toolId === 'lessons' || toolId === 'presentation' ? lessonsForEvent(event.id, division) : null;
  const hasDivisionCLabs =
    division !== 'A' &&
    (toolId === 'lab-practice' || toolId === 'lab-generator') &&
    labsForEvent(division, event.id).length > 0;
  return (
    <main
      id="main"
      className={`page-container event-workspace${course ? ' event-with-lessons' : ''}${hasDivisionCLabs ? ' event-with-archive-labs' : ''}`}
      data-slot={slot?.color}
    >
      <header className="orbit-event-head">
        <nav className="orbit-crumbs" aria-label="Breadcrumb">
          <Link href={home}>{teacher ? 'Student view' : 'My events'}</Link>
          {slot && <span>{eventSlotLabel(slot)}</span>}
          <span aria-current="page">{event.name}</span>
        </nav>
        <div className="event-feature-heading">
          <EventTile
            division={division}
            id={event.id}
            decorative
            pct={teacher ? undefined : (lessonPct ?? undefined)}
          />
          <div className="event-feature-title">
            <h1>{event.name}</h1>
            <p>
              {[
                `Division ${division}`,

                slot && eventSlotLabel(slot),
                rulePages &&
                  (rulePages[0] === rulePages[1]
                    ? `PDF page ${rulePages[0]}`
                    : `PDF pages ${rulePages[0]} to ${rulePages[1]}`),
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <div className="orbit-event-actions">
            {toolId === 'presentation' && (
              <button
                className="o-btn"
                data-tone="blue"
                onClick={() => window.dispatchEvent(new Event('akoizo:present-host'))}
              >
                Host a live presentation
              </button>
            )}
            {(toolId === 'binder-generator' || toolId === 'cheatsheet-generator') && (
              <Link className="o-btn" href="/notes">
                Open my notes
              </Link>
            )}
          </div>
        </div>
        <h2 className="sr-only" id="event-toolkit-title">
          {teacher ? 'Student toolkit' : 'Your toolkit'}
        </h2>
        <FeatureNavigation division={division} event={event} activeTool={toolId} />
        {teacher && (
          <div className="event-sidebar-note teacher-study-note">
            <TeacherDivisionPicker />
            <p>
              You’re seeing exactly what Division {division} students see. Nothing you do here
              counts as student work.
            </p>
          </div>
        )}
      </header>
      <div className="event-content" key={`${event.id}/${toolId ?? 'overview'}`}>
        {toolId === 'practice-tests' ? (
          <PracticeLibrary eventId={event.id} />
        ) : toolId === 'ranked-tests' && teacher ? (
          <section className="empty-state tool-placeholder">
            <Trophy size={30} aria-hidden="true" />
            <h2>Students see the ranked tests you assign here.</h2>
            <p>
              Build a ranked test at the difficulty you want, preview it with its source papers, and
              assign it from your Ranked Tests section.
            </p>
            <Link className="button button-primary" href="/dashboard/instructor?tab=ranked">
              Open Ranked Tests
            </Link>
          </section>
        ) : toolId === 'ranked-tests' ? (
          <RankedTestList key={`${profile!.id}:${division}:${event.id}`} eventId={event.id} />
        ) : division !== 'A' && toolId === 'cheatsheet-generator' ? (
          <CheatSheets key={`${profile!.id}:${event.id}`} eventId={event.id} />
        ) : division !== 'A' && toolId === 'binder-generator' ? (
          <Binders key={`${profile!.id}:${event.id}`} eventId={event.id} />
        ) : division !== 'A' && (toolId === 'video-grader' || toolId === 'course-generator') ? (
          <BuildTools
            key={`${profile!.id}:${division}:${event.id}:${toolId}`}
            eventId={event.id}
            division={division}
            mode={toolId === 'video-grader' ? 'grade' : 'course'}
          />
        ) : hasDivisionCLabs ? (
          <DivisionCLabs
            key={`${profile!.id}:${division}:${event.id}`}
            eventId={event.id}
            eventName={event.name}
            studentId={profile!.id}
            division={division === 'B' ? 'B' : 'C'}
          />
        ) : toolId === 'presentation' && course ? (
          <PresentationsView
            key={`${profile!.id}:${division}:${course.eventId}`}
            course={course}
            division={division}
          />
        ) : toolId === 'lessons' && course ? (
          <LessonsView
            key={`${profile!.id}:${division}:${course.eventId}`}
            course={course}
            studentId={profile!.id}
          />
        ) : (
          <section
            className={`empty-state tool-placeholder${toolId === 'rules' ? ' rules-panel' : ''}`}
          >
            {tool ? (
              <>
                {toolId === 'rules' ? (
                  <RulesPanel division={division} event={event} />
                ) : (
                  <>
                    <span className="tag">COMING SOON</span>
                    <h2>A little room for what’s next.</h2>
                    <p>
                      This {tool.name.toLowerCase()} page is ready. Study content hasn’t been added
                      yet.
                    </p>
                    {toolId !== 'lessons' && (
                      <Link
                        className="text-link"
                        href={`/dashboard/student/events/${event.id}/lessons`}
                      >
                        Back to Lessons
                      </Link>
                    )}
                  </>
                )}
              </>
            ) : (
              <>
                <BookOpen size={32} aria-hidden="true" />
                <span className="tag">{eventFocus[event.type].title.toUpperCase()}</span>
                <h2>Make room for your next discovery.</h2>
                <p>
                  Choose a feature from your toolkit to explore your study space. Lessons, practice,
                  and more are coming soon.
                </p>
              </>
            )}
          </section>
        )}
        <p className="source-note">
          Check your tournament rules for permitted materials.
        </p>
      </div>
    </main>
  );
}
