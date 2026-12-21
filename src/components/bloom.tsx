'use client';
import { EventTile, eventTables } from './event-tile';
import Link from 'next/link';
import { useState } from 'react';
import { type Division } from '@/lib/events';
import { eventPagePath } from '@/lib/seo';

export function EventTable() {
  const [division, setDivision] = useState<Division>('C');
  const [hover, setHover] = useState('');
  const items = eventTables[division];
  const current =
    items.find((e) => e.id === hover) ?? items.find((e) => e.id === 'astronomy') ?? items[0];
  return (
    <section className="bloom-table element-panel" aria-label="Explore events">
      <div className="bloom-bar">
        <h2>{items.length} events</h2>
        <div className="bloom-switch">
          {(['A', 'B', 'C'] as const).map((d) => (
            <button
              type="button"
              key={d}
              aria-pressed={division === d}
              onClick={() => {
                setDivision(d);
                setHover('');
              }}
            >
              Division {d}
            </button>
          ))}
        </div>
      </div>
      <div className="element-grid" data-division={division}>
        {items.map((e) => (
          <Link
            key={e.id}
            href={eventPagePath(division, e.id)}
            className="bloom-link"
            onMouseEnter={() => setHover(e.id)}
            onFocus={() => setHover(e.id)}
          >
            <EventTile division={division} id={e.id} />
          </Link>
        ))}
      </div>
      {current && (
        <div className="bloom-detail">
          <div>
            <strong>{current.name}</strong>
            <p>
              {current.category}, {current.type}
            </p>
          </div>
          <Link className="bloom-go" href={eventPagePath(division, current.id)}>
            View event →
          </Link>
        </div>
      )}
    </section>
  );
}
