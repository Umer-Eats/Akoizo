'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Trophy } from 'lucide-react';
import { useAuth } from './auth-context';
import type { Division } from '@/lib/events';
import { RankBadge } from './rank-badge';
import { rankLabel, PLACEMENT_TESTS, type CompetitiveRating } from '@/lib/competitive-rating';
import './student-profile.css';
type Ranking = {
  id: string;
  name: string;
  schoolId: string;
  school: string;
  division: Division;
  points: number;
  competitiveRank: Pick<CompetitiveRating, 'name' | 'tier' | 'rr' | 'placements'>;
};
type School = { id: string; name: string };
export function Rankings() {
  const [rows, setRows] = useState<Ranking[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [division, setDivision] = useState('All');
  const [school, setSchool] = useState('All');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const { profile } = useAuth();
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch('/api/rankings', { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error);
        setRows(body.rankings);
        setSchools(body.schools);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message || 'Could not load rankings.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retry]);
  const ranked = rows
    .filter(
      (row) =>
        (division === 'All' || row.division === division) &&
        (school === 'All' || row.schoolId === school),
    )
    .map((row, index) => ({ ...row, rank: index + 1 }));
  const results = ranked.filter((row) =>
    `${row.name} ${row.school}`.toLowerCase().includes(query.toLowerCase()),
  );
  const mine = profile ? rows.findIndex((row) => row.id === profile.id) : -1;
  const podium = !query && results.length >= 3 ? results.slice(0, 3) : [];
  const listed = podium.length ? results.slice(3) : results;
  const topSchools = Object.values(
    rows.reduce<Record<string, { name: string; points: number }>>((all, row) => {
      all[row.schoolId] ??= { name: row.school, points: 0 };
      all[row.schoolId].points += row.points;
      return all;
    }, {}),
  )
    .sort((a, b) => b.points - a.points)
    .slice(0, 3);
  const rankLine = (row: Ranking) =>
    row.competitiveRank.name === 'Unranked'
      ? `${row.competitiveRank.placements}/${PLACEMENT_TESTS} placement tests`
      : rankLabel(row.competitiveRank);
  return (
    <section id="board" className="orbit-rankings rank-embed" aria-label="Leaderboard">
      <header className="atlas-band">
        <div>
          <small>Live board</small>
          <h2>Global rankings</h2>
        </div>
        {!loading && !error && (
          <div className="atlas-stats">
            {[
              [results.length, 'Students shown'],
              [new Set(results.map((r) => r.schoolId)).size, 'Schools shown'],
              [results[0]?.points ?? 0, 'Top points'],
            ].map(([n, label]) => (
              <div key={label}>
                <strong>{n}</strong>
                {label}
              </div>
            ))}
          </div>
        )}
      </header>
      <section className="o-card o-rank-filters" aria-label="Find ranked students">
        <div className="o-seg" role="group" aria-label="Filter rankings by division">
          {['All', 'A', 'B', 'C'].map((value) => (
            <button
              key={value}
              aria-pressed={division === value}
              onClick={() => setDivision(value)}
            >
              {value === 'All' ? 'All' : `Division ${value}`}
            </button>
          ))}
        </div>
        <label className="o-rank-search">
          <span className="sr-only">Search members or schools</span>
          <Search size={16} aria-hidden="true" />
          <input
            placeholder="Search members or schools"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter rankings by school"
          value={school}
          onChange={(e) => setSchool(e.target.value)}
        >
          <option value="All">All schools</option>
          {schools.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </section>
      <div className="o-rank-layout">
        <section className="o-card o-rank-board" aria-labelledby="rank-board-title">
          <div className="o-card-head">
            <h2 id="rank-board-title">Top 500 all time</h2>
            <span className="o-muted">Up to 100 points per ranked test</span>
          </div>
          <p className="sr-only" aria-live="polite">
            {loading ? '' : `Showing ${results.length} of the top 500 students by all time points`}
          </p>
          {loading ? (
            <p className="loading-state" role="status">
              Loading rankings…
            </p>
          ) : error ? (
            <div className="o-empty">
              <p role="alert">{error}</p>
              <button className="o-btn" data-tone="blue" onClick={() => setRetry(retry + 1)}>
                Try again
              </button>
            </div>
          ) : results.length ? (
            <>
              {podium.length > 0 && (
                <ol className="o-podium" aria-label="Top three">
                  {[podium[1], podium[0], podium[2]].map((row) => (
                    <li key={row.id} data-place={row.rank}>
                      <Link href={`/students/${encodeURIComponent(row.id)}`}>
                        <span className="o-podium-place">{row.rank}</span>
                        <strong>{row.name}</strong>
                        <small>{row.school}</small>
                        <b>{row.points.toLocaleString('en-US')}</b>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
              {listed.length > 0 && (
                <div
                  className="global-ranking-grid o-rank-table"
                  role="region"
                  aria-label="Global rankings"
                >
                  <div className="o-rank-row o-rank-th" aria-hidden="true">
                    <span>#</span>
                    <span>Member</span>
                    <span>School</span>
                    <span>Div</span>
                    <span>Rank</span>
                    <span>Points</span>
                  </div>
                  {listed.map((row) => (
                    <Link
                      key={row.id}
                      className="ranked-student-card global-ranking-card o-rank-row"
                      data-mine={row.id === profile?.id || undefined}
                      href={`/students/${encodeURIComponent(row.id)}`}
                      aria-label={`View ${row.name} ranked profile`}
                    >
                      <span className="o-rank-place">{row.rank}</span>
                      <span className="o-rank-member">
                        <h2>{row.name}</h2>
                        {row.id === profile?.id && (
                          <span className="o-chip" data-tone="blue">
                            You
                          </span>
                        )}
                      </span>
                      <span className="o-muted">{row.school}</span>
                      <span>{row.division}</span>
                      <span className="o-rank-badge">
                        <RankBadge rank={row.competitiveRank} size={24} />
                        {rankLine(row)}
                      </span>
                      <b>{row.points.toLocaleString('en-US')}</b>
                    </Link>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="o-empty">
              <Trophy size={30} aria-hidden="true" />
              <h3>{rows.length ? 'No matching rankings.' : 'No ranked scores yet.'}</h3>
              <p>
                {rows.length
                  ? 'Try a different division, school, or search.'
                  : 'Rankings will appear when students start earning points in ranked tests.'}
              </p>
            </div>
          )}
        </section>
        <aside className="o-rank-side">
          <section className="o-card o-ink o-rank-you" aria-label="Your place">
            <p className="o-lbl">Your place</p>
            {mine >= 0 ? (
              <>
                <strong>#{mine + 1}</strong>
                <p className="o-muted">
                  {rows[mine].points.toLocaleString('en-US')} points {rankLine(rows[mine])}
                </p>
                <Link
                  className="o-btn"
                  data-tone="blue"
                  data-size="sm"
                  href={`/students/${encodeURIComponent(rows[mine].id)}`}
                >
                  My ranked profile
                </Link>
              </>
            ) : (
              <>
                <h3>{profile ? 'Not ranked yet.' : 'Find your place.'}</h3>
                <p className="o-muted">
                  {profile
                    ? 'Finish a ranked test to join the board.'
                    : 'Log in and take a ranked test to join the board.'}
                </p>
                <Link
                  className="o-btn"
                  data-tone="blue"
                  data-size="sm"
                  href={profile ? '/dashboard/student' : '/login/student'}
                >
                  {profile ? 'Open my study space' : 'Student login'}
                </Link>
              </>
            )}
          </section>
          {topSchools.length > 0 && (
            <section className="o-card o-rank-schools" aria-label="Top schools">
              <p className="o-lbl">Top schools</p>
              <ol>
                {topSchools.map((entry, index) => (
                  <li key={entry.name}>
                    <strong>
                      {index + 1}. {entry.name}
                    </strong>
                    <span>{entry.points.toLocaleString('en-US')}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <p className="o-rank-note">
            Public rankings show first name, last initial and school. Each ranked test is worth up
            to 100 points, matching the percentage score. You can turn this off in Settings.
          </p>
        </aside>
      </div>
    </section>
  );
}
