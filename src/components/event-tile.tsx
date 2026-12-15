import { eventsForDivision, type Division } from '@/lib/events';
import { groupBySlot } from './landing-data';

function symbol(name: string) {
  const special: Record<string, string> = {
    'Circuit Lab': 'Ci',
    Codebusters: 'Cb',
    'Crime Busters': 'Cr',
    'Mystery Packaging': 'My',
    'Professor Jensen’s Potions': 'Pj',
    Boomilever: 'Bl',
    Hovercraft: 'Hv',
    'Ping Pong Parachute': 'Pp',
  };
  if (special[name]) return special[name];
  const words = name
    .split(/[^A-Za-z]+/)
    .filter((w) => w && !['and', 'of', 'the'].includes(w.toLowerCase()));
  return (words[0]?.[0] || '') + (words[1]?.[0] || words[0]?.[1] || '').toLowerCase();
}

function buildTable(division: Division) {
  const ordered = groupBySlot(division, eventsForDivision(division)).flatMap((group) =>
    group.events.map((event) => ({ ...event, slot: group.color })),
  );
  return ordered.map((event, index) => ({
    ...event,
    number: String(index + 1).padStart(2, '0'),
    symbol: symbol(event.name),
  }));
}
export const eventTables = { A: buildTable('A'), B: buildTable('B'), C: buildTable('C') };
export function EventTile({
  division,
  id,
  decorative = false,
  pct,
}: {
  division: Division;
  id: string;
  decorative?: boolean;
  /** Lesson progress, shown in the tile's top corner. */
  pct?: number;
}) {
  const event = eventTables[division].find((e) => e.id === id);
  if (!event) return null;
  return (
    <span
      className="bloom-tile"
      data-slot={event.slot}
      aria-hidden={decorative || undefined}
      title={event.name}
    >
      <small>{event.number}</small>
      {pct !== undefined && <em className="bloom-tile-pct">{pct}%</em>}
      <strong aria-hidden="true">{event.symbol}</strong>
      <span>{event.name}</span>
    </span>
  );
}

/** Two letters for any title, the way event symbols are made. */
export const titleSymbol = symbol;

/** The event's symbol alone on its pale timeslot colour, for rows and lists. */
export function EventSym({ division, id }: { division: Division; id: string }) {
  const event = eventTables[division].find((e) => e.id === id);
  if (!event) return null;
  return (
    <span className="o-sym" title={event.name} data-slot={event.slot} aria-hidden="true">
      <small>{event.number}</small>
      {event.symbol}
    </span>
  );
}
