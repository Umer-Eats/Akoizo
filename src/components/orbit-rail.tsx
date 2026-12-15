'use client';
import { SidebarToggle } from './sidebar-toggle';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { openCommandPalette } from './command-palette';
import { useSettings } from './providers';
import { useAuth } from './auth-context';
import { eventsForDivision, type Division } from '@/lib/events';
import { slotForEvent } from '@/lib/event-slots';
import { lessonsForEvent } from '@/lib/lessons-registry';
import type { DashboardData } from '@/lib/domain';

/** Ako as he appears in the sidebar until his redesign. */
export function AkoPixel() {
  return (
    <svg width="34" height="34" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="0" width="2" height="2" fill="#7fa8ff" />
      <rect x="5" y="0" width="2" height="2" fill="#7fa8ff" />
      <rect x="1" y="2" width="6" height="4" fill="#cfe0ff" />
      <rect x="2" y="3" width="1" height="1" fill="#12141a" />
      <rect x="5" y="3" width="1" height="1" fill="#12141a" />
      <rect x="3" y="4" width="2" height="1" fill="#ff9fb8" />
      <rect x="2" y="6" width="4" height="2" fill="#7fa8ff" />
    </svg>
  );
}

/** The frame every sidebar shares: logo, search, the page's links, then theme, motion and account. */
export function RailFrame({
  search,
  children,
  extra,
  onSignOut,
}: {
  search: string;
  children: ReactNode;
  extra?: ReactNode;
  onSignOut: () => void;
}) {
  const { profile } = useAuth();
  const { motion, toggleMotion, toggleTheme } = useSettings();
  const instructor = profile?.role === 'instructor';
  return (
    <><SidebarToggle id="site-sidebar"/><aside id="site-sidebar" className="orbit-rail" data-role={profile?.role}>
      <Link href="/" className="lx-brand" aria-label="Akoizo home">
        <span className="lx-brand-mark" aria-hidden="true" />
        akoizo
      </Link>
      <button type="button" className="orbit-rail-search" onClick={openCommandPalette}>
        <span>{search}</span>
        <kbd>Ctrl K</kbd>
      </button>
      <div className="orbit-rail-body">{children}</div>
      {extra}
      <div className="orbit-rail-toggles">
        <button type="button" onClick={toggleTheme}>
          Theme
        </button>
        <button type="button" onClick={toggleMotion} aria-pressed={motion}>
          {motion ? 'Motion on' : 'Motion off'}
        </button>
      </div>
      <div className="orbit-account">
        <i className={instructor ? 'is-instructor' : ''} aria-hidden="true" />
        <div>
          <strong>{profile?.displayName}</strong>
          <small>
            {instructor
              ? 'Instructor'
              : [
                  profile?.schoolCommunityName || profile?.schoolName,
                  profile?.division && `Div ${profile.division}`,
                ]
                  .filter(Boolean)
                  .join(', ')}
          </small>
        </div>
        <button type="button" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </aside></>
  );
}

const studentLinks = [
  ['/dashboard/student', 'My dashboard'],
  ['/attendance', 'Attendance'],
  ['/notes', 'Notes'],
  ['/community', 'Community'],
  ['/dashboard/binders', 'Binders'],
  ['/dashboard/courses', 'Courses'],
  ['/dashboard/cheatsheets', 'Cheat sheets'],
  ['/settings/student', 'Settings'],
] as const;

/** The student sidebar, with pending work and the student's own events. */
export function StudentRail({ onSignOut }: { onSignOut: () => void }) {
  const path = usePathname();
  const { profile, request } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const division = (data?.profile.division ?? profile?.division ?? 'C') as Division;
  const load = useCallback(() => {
    request<DashboardData>('/api/dashboard')
      .then(setData)
      .catch(() => undefined);
    request<string[]>(`/api/event-selections?division=${division}`)
      .then(setChosen)
      .catch(() => undefined);
  }, [request, division]);
  useEffect(() => {
    load();
    window.addEventListener('akoizo:selections', load);
    window.addEventListener('akoizo:dashboard', load);
    return () => {
      window.removeEventListener('akoizo:selections', load);
      window.removeEventListener('akoizo:dashboard', load);
    };
  }, [load]);
  const pending = data?.assignments.filter((a) => !a.completedAt).length ?? 0;
  const progress = (profile && data?.progress[profile.id]) || [];
  const all = eventsForDivision(division);
  const mine = all
    .filter((event) => chosen.includes(event.id))
    .map((event) => {
      const total = lessonsForEvent(event.id, division)?.lessons.length ?? 0;
      const done = progress.find((p) => p.eventId === event.id)?.lessons ?? 0;
      return { event, pct: total ? Math.round((Math.min(done, total) / total) * 100) : 0 };
    })
    .sort((a, b) => b.pct - a.pct || a.event.name.localeCompare(b.event.name));
  const eventPath = path.match(/^\/dashboard\/student\/events\/([^/]+)/)?.[1];
  return (
    <RailFrame
      search="Search events, notes"
      onSignOut={onSignOut}
      extra={
        <Link className="orbit-ako" href="/settings/student#settings-ako">
          <AkoPixel />
          <span>
            <strong>Ako</strong>
            <small>Ask Ako anything</small>
          </span>
        </Link>
      }
    >
      <nav aria-label="Student tools">
        {studentLinks.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={
              path === href ||
              (href === '/dashboard/student' && path.startsWith(href) && !eventPath)
                ? 'page'
                : undefined
            }
          >
            <span>{label}</span>
            {href === '/dashboard/student' && pending > 0 && (
              <b className="orbit-count" aria-label={`${pending} assignments to do`}>
                {pending}
              </b>
            )}
          </Link>
        ))}
      </nav>
      <p className="orbit-rail-label">My events · {mine.length}</p>
      <nav aria-label="My events" className="orbit-rail-events">
        {mine.map(({ event, pct }) => (
          <Link
            key={event.id}
            href={`/dashboard/student/events/${event.id}/lessons`}
            aria-current={eventPath === event.id ? 'page' : undefined}
          >
            <span>
              <i data-slot={slotForEvent(event.id, division)?.color ?? 'unassigned'} />
              {event.name}
            </span>
            <small>{pct}%</small>
          </Link>
        ))}
        <Link
          onClick={(e) => {
            if (
              path === '/dashboard/student' &&
              !e.metaKey &&
              !e.ctrlKey &&
              !e.shiftKey &&
              !e.altKey
            ) {
              e.preventDefault();
              window.dispatchEvent(new Event('akoizo:catalog'));
            }
          }}
          className="orbit-rail-all"
          href="/dashboard/student#event-catalog"
        >
          All {all.length} events →
        </Link>
      </nav>
    </RailFrame>
  );
}
