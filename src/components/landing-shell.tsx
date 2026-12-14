'use client';
import { Valley } from './science-friends';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowRight, LayoutDashboard, Users, Library, GraduationCap, Files, Settings, Trophy, LogOut,
  CalendarCheck2,
  Menu,
  Moon,
  NotebookPen,
  Pause,
  Play,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { CommandPalette, openCommandPalette } from './command-palette';
import { useSettings } from './providers';
import { useAuth, authMessage } from './auth-context';
import { donationsOpen } from '@/lib/donate';
import { eventsForDivision } from '@/lib/events';
import { slotForEvent } from '@/lib/event-slots';
import { MemberPresence } from './member-presence';
import './attendance-nav.css';

const links = [
  { href: '/study-tools', label: 'Study tools' },
  { href: '/rankings', label: 'Rankings' },
  { href: '/mission', label: 'Mission' },
  ...(donationsOpen ? [{ href: '/support', label: 'Donate' }] : []),
  { href: '/contact', label: 'Contact' },
];

export function LandingNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const { toggleTheme } = useSettings();
  const { profile, logOut } = useAuth();
  const isWorkspace = [
    '/dashboard',
    '/notes',
    '/community',
    '/settings',
    '/students',
    '/attendance',
  ].some((route) => path === route || path.startsWith(`${route}/`));
  // Inside an event, the event name (in its timeslot colour) takes the place of the main links.
  const eventId = path.match(/^\/dashboard\/student\/events\/([^/]+)(?:\/|$)/)?.[1];
  const division = profile?.division;
  const event =
    division && eventId
      ? eventsForDivision(division).find((item) => item.id === eventId)
      : undefined;
  const logout = () => logOut().catch((e) => setError(authMessage(e)));
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);
  const current = (href: string) =>
    path === href || (href === '/support' && path === '/donate') ? 'page' : undefined;
  return (
    <> <header className="lx-nav">
      <MemberPresence />
      <div className="lx-nav-bar">
        <Link href="/" className="lx-brand" aria-label="Akoizo home">
          <span className="lx-brand-mark" aria-hidden="true" />
          akoizo
        </Link>
        {event && division ? (
          <Link
            className="lx-nav-event"
            data-slot={slotForEvent(event.id, division)?.color ?? 'unassigned'}
            href={`/dashboard/student/events/${event.id}`}
          >
            <i aria-hidden="true" />
            {event.name}
          </Link>
        ) : !isWorkspace ? (
          <nav className="lx-nav-links" aria-label="Main navigation">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={current(link.href)}>
                {link.label}
                {current(link.href) && <span className="lx-nav-glide" aria-hidden="true" />}
              </Link>
            ))}
          </nav>
        ) : null}
        <div className="lx-nav-right">
          {profile && (
            <Link
              className="lx-nav-notes lx-nav-attendance"
              href="/attendance"
              title="Attendance"
              aria-label="Attendance"
              aria-current={current('/attendance')}
            >
              <CalendarCheck2 size={15} aria-hidden="true" />
              <span>Attendance</span>
            </Link>
          )}
          <button className="vx-nav-search" type="button" onClick={openCommandPalette}>
            <Search size={14} aria-hidden="true" />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>
          {profile && isWorkspace && (
            <>
              <Link
                className="lx-nav-notes"
                href="/notes"
                aria-current={path.startsWith('/notes') ? 'page' : undefined}
                title="Notes"
              >
                <NotebookPen size={15} aria-hidden="true" />
                <span>Notes</span>
              </Link>
              <Link
                className="lx-nav-text lx-nav-hide lx-nav-extra"
                href="/community"
                aria-current={current('/community')}
              >
                Community
              </Link>
              <Link
                className="lx-nav-text lx-nav-hide lx-nav-extra"
                href="/dashboard/binders"
                aria-current={current('/dashboard/binders')}
              >
                Binders
              </Link>
              <Link
                className="lx-nav-text lx-nav-hide lx-nav-extra"
                href="/dashboard/courses"
                aria-current={current('/dashboard/courses')}
              >
                Courses
              </Link>
              <Link
                className="lx-nav-text lx-nav-hide lx-nav-extra"
                href="/dashboard/cheatsheets"
                aria-current={current('/dashboard/cheatsheets')}
              >
                Cheat sheets
              </Link>
              <Link
                className="lx-nav-text lx-nav-hide lx-nav-extra"
                href={`/settings/${profile.role}`}
                aria-current={current(`/settings/${profile.role}`)}
              >
                Settings
              </Link>
              <button className="lx-nav-text lx-nav-hide" onClick={logout}>
                Sign out
              </button>
            </>
          )}
          {profile ? (
            <Link className="lx-btn lx-btn-primary lx-nav-hide" href={`/dashboard/${profile.role}`}>
              My dashboard
            </Link>
          ) : (
            <>
              <Link className="lx-nav-text lx-nav-hide lx-nav-extra" href="/login/instructor">
                Instructors
              </Link>
              <Link className="lx-btn lx-btn-primary lx-nav-hide" href="/login/student">
                Student login
              </Link>
            </>
          )}
          <button
            className="lx-icon-btn lx-theme"
            onClick={toggleTheme}
            aria-label="Switch color theme"
          >
            <Sun className="lx-sun" size={18} />
            <Moon className="lx-moon" size={18} />
          </button>
          <button
            className={`lx-icon-btn lx-menu-btn${event ? ' lx-menu-always' : ''}`}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="lx-drawer"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="lx-drawer" className="lx-drawer" aria-label="Mobile navigation">
          {!isWorkspace &&
            links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={current(link.href)}>
                {link.label} <ArrowRight size={20} aria-hidden="true" />
              </Link>
            ))}
          {profile && isWorkspace && (
            <>
              <Link href="/notes">
                Notes <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link href="/attendance">
                Attendance <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link href="/community">
                Community <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link href={`/settings/${profile.role}`}>
                Settings <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link href="/dashboard/binders">
                Binders <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link href="/dashboard/courses">
                Courses <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <Link href="/dashboard/cheatsheets">
                Cheat sheets <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </>
          )}
          <div className="lx-drawer-actions">
            {profile ? (
              <>
                <Link className="lx-btn lx-btn-primary" href={`/dashboard/${profile.role}`}>
                  My dashboard
                </Link>
                {isWorkspace && (
                  <button className="lx-btn lx-btn-line" onClick={logout}>
                    Sign out
                  </button>
                )}
              </>
            ) : (
              <>
                <Link className="lx-btn lx-btn-primary" href="/login/student">
                  Student login
                </Link>
                <Link className="lx-btn lx-btn-line" href="/login/instructor">
                  Instructor login
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
      <CommandPalette />
      {error && (
        <p className="form-error lx-nav-error" role="alert">
          {error}
        </p>
      )}
    </header>
{profile?.role==='student' && isWorkspace && <aside className="orbit-rail">
<Link href="/" className="lx-brand" aria-label="Akoizo home"><span className="lx-brand-mark" aria-hidden="true"/>akoizo</Link>
<button onClick={openCommandPalette}><Search size={17}/>Search <kbd>Ctrl K</kbd></button>
<nav aria-label="Student tools">{([
['/dashboard/student','My dashboard',LayoutDashboard],
['/attendance','Attendance',CalendarCheck2],
['/notes','Notes',NotebookPen],
['/community','Community',Users],
['/dashboard/binders','Binders',Library],
['/dashboard/courses','Courses',GraduationCap],
['/dashboard/cheatsheets','Cheat sheets',Files],
['/rankings','Rankings',Trophy],
['/settings/student','Settings',Settings]
] as const).map(([href,label,Icon])=><Link key={href} href={href} aria-current={current(href)}><Icon size={17}/>{label}</Link>)}</nav>
<div className="orbit-account"><button onClick={toggleTheme}><Moon size={16}/>Switch theme</button><strong>{profile.displayName}</strong><small>{profile.schoolName}</small><button onClick={logout}><LogOut size={16}/>Sign out</button></div>
</aside>}</>
  );
}

const index = [
  { href: '/study-tools', label: 'Study tools and event guides' },
  { href: '/rankings', label: 'Global rankings' },
  { href: '/mission', label: 'Our mission' },
  { href: '/mission#who-we-are', label: 'Who made Akoizo' },
  { href: '/contact', label: 'Add your school' },
  ...(donationsOpen ? [{ href: '/support', label: 'Support Akoizo' }] : []),
  { href: '/login/student', label: 'Student login' },
  { href: '/login/instructor', label: 'Instructor login' },
];

export function LandingFooter() {
  const { motion, toggleMotion } = useSettings();
  return (
    <footer className="lx-footer">
      <div className="lx-footer-inner">
        <div className="lx-footer-top">
          <div>
            <Link className="lx-brand" href="/">
              <span className="lx-brand-mark" aria-hidden="true" />
              akoizo
            </Link>
            <p>Free Science Olympiad lessons, labs and past tests for your team.</p>
          </div>
          <nav aria-label="Site index">
            <h2>Explore Akoizo</h2>
            <ul className="lx-index">
              {index.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="lx-footer-legal">
          <span>© {new Date().getFullYear()} Akoizo. An independent learning project.</span>
          <span>Not affiliated with Science Olympiad, Inc.</span>
          <Link href="/privacy">Privacy</Link>
          <Link href="/credits">Credits &amp; licenses</Link>
          <button className="lx-nav-text" onClick={toggleMotion}>
            {motion ? <Pause size={13} /> : <Play size={13} />} Motion {motion ? 'on' : 'off'}
          </button>
        </div>
      </div>
      <Valley />
    </footer>
  );
}
