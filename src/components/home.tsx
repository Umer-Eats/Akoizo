'use client';
import { Friend, StudyScene } from './science-friends';
import { EventTile } from './event-tile';
import { EventTable } from './bloom';
import Link from 'next/link';
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  FileText,
  FlaskConical,
  Folder,
  FolderOpen,
  Plus,
  Search,
  Trophy,
} from 'lucide-react';
import { eventsForDivision, type Division } from '@/lib/events';
import { eventPagePath } from '@/lib/seo';
import { HomeShowcase } from './home-showcase';
import { groupBySlot } from './landing-data';
import { openCommandPalette } from './command-palette';
import { VaultWorkspace } from './vault-workspace';

const delay = (d: number) => ({ '--d': d }) as CSSProperties;

// Elements marked data-reveal fade in once as they scroll into view.
function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute('data-in', '');
          observer.unobserve(entry.target);
        }),
      { rootMargin: '0px 0px -12% 0px' },
    );
    items.forEach((item) => observer.observe(item));
    document.documentElement.dataset.reveal = 'ready';
    // Cards and buttons glow where the pointer is.
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.vx-card, .vx-btn');
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
      delete document.documentElement.dataset.reveal;
    };
  }, []);
}

function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string;

  title: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="vx-section" aria-labelledby={`${id}-title`}>
      <div className="lx-wrap">
        <header className="vx-section-head" data-reveal>
          {id === 'workspace' ? (
            <Friend kind="atom" />
          ) : id === 'events' ? (
            <Friend kind="sprout" />
          ) : null}

          <h2 id={`${id}-title`}>{title}</h2>
          {lead && <p className="vx-lead">{lead}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}

// A big statement whose words light up as it scrolls past.
function Statement({ text }: { text: string }) {
  return (
    <section className="vx-statement" aria-label="What Akoizo is">
      <p className="lx-wrap">
        {text.split(' ').map((word, i) => (
          <span key={i} className={word.startsWith('[[') ? 'vx-st-link' : undefined}>
            {word.replace(/\[\[|\]\]/g, '')}{' '}
          </span>
        ))}
      </p>
    </section>
  );
}

function Explorer() {
  const [division, setDivision] = useState<Division>('C');
  const [query, setQuery] = useState('');
  const [closed, setClosed] = useState<string[]>([]);
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groupBySlot(
      division,
      eventsForDivision(division).filter((event) => event.name.toLowerCase().includes(q)),
    );
  }, [division, query]);
  const slotted = groups.some((group) => group.color !== 'unassigned');
  const total = groups.reduce((n, g) => n + g.events.length, 0);
  return (
    <div className="vx-explorer" data-reveal>
      <div className="vx-explorer-bar">
        <div className="vx-vaults" role="group" aria-label="Division">
          {(['A', 'B', 'C'] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={division === d}
              onClick={() => setDivision(d)}
            >
              Division {d}
            </button>
          ))}
        </div>
        <label className="vx-filter">
          <Search size={14} aria-hidden="true" />
          <span className="sr-only">Filter events</span>
          <input
            type="search"
            placeholder="Filter events"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <span className="vx-count">{total} events</span>
      </div>
      {groups.length ? (
        <div className="vx-tree" aria-live="polite">
          {groups.map((group) => {
            const isClosed = closed.includes(group.color) && !query;
            return (
              <div className="vx-folder" key={group.color} data-slot={group.color}>
                <button
                  type="button"
                  className="vx-folder-head"
                  aria-expanded={!isClosed}
                  onClick={() =>
                    setClosed((c) =>
                      c.includes(group.color)
                        ? c.filter((x) => x !== group.color)
                        : [...c, group.color],
                    )
                  }
                >
                  <ChevronDown size={14} aria-hidden="true" />
                  {isClosed ? (
                    <Folder size={15} aria-hidden="true" />
                  ) : (
                    <FolderOpen size={15} aria-hidden="true" />
                  )}
                  <i aria-hidden="true" />
                  {slotted ? group.label : `Division ${division} events`}
                  <span>{group.events.length}</span>
                </button>
                {!isClosed && (
                  <ul>
                    {group.events.map((event, i) => (
                      <li key={event.id} style={delay(i)}>
                        <Link href={eventPagePath(division, event.id)}>
                          <EventTile division={division} id={event.id} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="vx-empty">
          No Division {division} event matches “{query}”.
        </p>
      )}
      <p className="vx-explorer-foot">
        <span>
          Folders follow tournament timeslot groups. Confirm your schedule with your organisers.
        </span>
        <Link className="lx-link" href="/study-tools">
          Full event catalog <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}

const tools = [
  {
    icon: BookOpen,
    file: 'lessons',
    title: 'Event lessons',
    body: 'Study a worked example, explore a model and check your understanding with a few questions.',
  },
  {
    icon: FileText,
    file: 'past-tests',
    title: 'Past tournament tests',
    body: 'Answer questions beside the original paper. Your draft saves as you work.',
  },
  {
    icon: FlaskConical,
    file: 'labs',
    title: 'Virtual labs',
    body: 'Write a hypothesis, move the controls, record trials in a lab notebook you can export.',
  },
  {
    icon: FolderOpen,
    file: 'binders',
    title: 'Binders and cheatsheets',
    body: 'Build the binder and cheatsheet you bring to the tournament, and drill vocab in quick rounds.',
  },
  {
    icon: Trophy,
    file: 'ranked',
    title: 'Ranked tests',
    body: 'Earn points for your school and see your place in the global rankings.',
  },
];

const questions = [
  [
    'Is Akoizo really free?',
    'Yes. No paywalls and no ads. Every lesson and every practice test stays free, for every school.',
  ],
  [
    'Who can use it?',
    'Science Olympiad students in Division A, B and C, and the teachers and coaches who run their teams.',
  ],
  [
    'How does my school join?',
    'A coach emails us with the school’s name, location and divisions. Once set up, the coach shares a joining password with students.',
  ],
  [
    'Can I look around before signing in?',
    'Yes. Every event has a public study guide, and the screens on this page come from a real student account.',
  ],
  [
    'Is Akoizo part of Science Olympiad?',
    'No. Akoizo is an independent learning project and is not affiliated with Science Olympiad, Inc.',
  ],
];

export function Home() {
  useReveal();
  return (
    <main id="main" className="lx-page vx-page">
      <section className="bloom-home" aria-labelledby="hero-title">
        <div className="bloom-intro">
          <h1 id="hero-title">
            What will you <span>compete in?</span>
          </h1>
          <p>Explore Science Olympiad events, try a lab or practice with past tournament papers.</p>
          <div className="bloom-actions">
            <Link className="bloom-go" href="/login/student">
              Open your study space <ArrowRight size={17} />
            </Link>
            <button type="button" onClick={openCommandPalette}>
              <Search size={16} /> Search events
            </button>
          </div>
          <Friend />
        </div>
        <EventTable />
      </section>
      <Statement text="Two stars are born in the same cloud. Why does one become a [[white]] [[dwarf]] while the other explodes?" />

      <Section
        id="workspace"
        title={
          <>
            Study the life of a <em>star.</em>
          </>
        }
        lead="Follow an Astronomy lesson from your first note to a question about how a star’s mass shapes its future."
      >
        <VaultWorkspace />
      </Section>

      <Section
        id="events"
        title="Which events share a timeslot?"
        lead="Choose your division and open a group to see which events may overlap at your tournament."
      >
        <Explorer />
      </Section>

      <Section
        id="toolkit"
        title="What do you need to practice?"
        lead="Try a timed paper for speed, a virtual lab for technique or a lesson for a topic you missed."
      >
        <div className="vx-cards">
          {tools.map((tool, i) => (
            <article className="vx-card" key={tool.file} data-reveal style={delay(i)}>
              <span className="tool-icon">
                <tool.icon size={20} aria-hidden="true" />
              </span>
              <h3>{tool.title}</h3>
              <p>{tool.body}</p>
            </article>
          ))}
          <Link className="vx-card vx-card-cta" href="/login/student" data-reveal style={delay(5)}>
            <span className="tool-icon">
              <Plus size={20} aria-hidden="true" />
            </span>
            <h3>Join your school team</h3>
            <p>Ask your coach for the school password to see your assignments.</p>
          </Link>
        </div>
      </Section>

      <Section
        id="inside"
        title="Take a look inside a student account"
        lead="Watch a student choose an event, open a lesson and work through a past test."
      >
        <div data-reveal>
          <HomeShowcase />
        </div>
      </Section>

      <Section
        id="method"
        title="Your first Science Olympiad practice"
        lead="Bring your school password and the names of the events you want to try."
      >
        <ol className="vx-steps">
          {[
            [
              'Pick your events',
              'Choose your division and events. Each one opens its own course, tests and rules.',
            ],
            [
              'Join your school',
              'Enter the joining password from your coach to land in your school’s study group.',
            ],
            [
              'Learn and practise',
              'Work through lessons, sit past papers, review mistakes and watch your ranking move.',
            ],
          ].map(([title, body], i) => (
            <li key={title} data-reveal style={delay(i)}>
              <span>
                <input
                  type="checkbox"
                  checked={i === 0}
                  readOnly
                  tabIndex={-1}
                  aria-hidden="true"
                />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="vx-callout-wide" data-reveal>
          <p>
            <b>For coaches</b>
            Your school is added for free, with tools for assignments, ranked tests and progress.
          </p>
          <Link className="vx-btn" href="/contact">
            Add your school <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </Section>

      <Section
        id="questions"
        title="Joining Akoizo with your school"
        lead={
          <>
            Have a question about your team?{' '}
            <Link className="lx-link" href="/contact">
              Write to us <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </>
        }
      >
        <div className="vx-faq" data-reveal>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                <ChevronDown size={16} aria-hidden="true" />
                {q}
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="vx-close" aria-labelledby="free-title">
        <div className="lx-wrap" data-reveal>
          <StudyScene space />
          <h2 id="free-title">
            Every event is free
            <br />
            <em>for every school.</em>
          </h2>
          <p className="vx-lead">
            A high school student built Akoizo so teams can share lessons, labs and past tests
            without paying for a subscription or seeing ads.
          </p>
          <div className="vx-actions">
            <Link className="vx-btn" href="/login/student">
              Start studying free <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="vx-btn vx-btn-ghost" href="/mission">
              Read our mission
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
