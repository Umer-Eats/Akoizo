'use client';
import Link from 'next/link';
import { useState } from 'react';
import { eventTables, EventTile } from './event-tile';
import { eventPagePath } from '@/lib/seo';
import type { Division } from '@/lib/events';

export function PublicTable({
  compact = false,
  catalog = false,
}: {
  compact?: boolean;
  catalog?: boolean;
}) {
  const [division, setDivision] = useState<Division>('C');
  const [search, setSearch] = useState('');
  const [slot, setSlot] = useState('');
  const slots = [...new Set(eventTables[division].map((e) => e.slot))];
  const list = eventTables[division].filter(
    (e) => (!slot || slot === e.slot) && e.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <div className={'atlas-table' + (compact ? ' miniature' : '') + (catalog ? ' directory' : '')}>
      {!compact && (
        <div className="atlas-controls">
          <div role="group" aria-label="Division">
            {(['A', 'B', 'C'] as const).map((d) => (
              <button
                key={d}
                aria-pressed={division === d}
                onClick={() => {
                  setDivision(d);
                  setSlot('');
                }}
              >
                Division {d}
              </button>
            ))}
          </div>
          {catalog && (
            <input
              type="search"
              placeholder="Search events"
              aria-label="Search events"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          )}
          {catalog && slots.length > 1 && (
            <select aria-label="Timeslot" value={slot} onChange={(e) => setSlot(e.target.value)}>
              <option value="">All timeslots</option>
              {slots.map((color) => (
                <option key={color} value={color}>
                  {color === 'unassigned'
                    ? 'Other events'
                    : color === 'gray'
                      ? 'Builds'
                      : color.charAt(0).toUpperCase() + color.slice(1) + ' timeslot'}
                </option>
              ))}
            </select>
          )}
          <span aria-live="polite">
            {list.length} {list.length === 1 ? 'event' : 'events'}
          </span>
        </div>
      )}
      <div className="atlas-grid" data-stagger={division === 'C' && !catalog}>
        {list.map((e) =>
          compact ? (
            <EventTile key={e.id} division={division} id={e.id} decorative />
          ) : (
            <Link key={e.id} href={eventPagePath(division, e.id)} aria-label={e.name}>
              <EventTile division={division} id={e.id} />
            </Link>
          ),
        )}
      </div>
      {!list.length && <button onClick={() => setSearch('')}>No matches. Clear search</button>}
    </div>
  );
}
