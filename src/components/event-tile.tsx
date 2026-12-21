import {
  type LucideIcon,
  HeartPulse,
  Fingerprint,
  Box,
  Microscope,
  Satellite,
  Binary,
  Sprout,
  Telescope,
  TestTubes,
  Gem,
  FlaskConical,
  Droplets,
  CircuitBoard,
  Network,
  Dna,
  Mountain,
  Thermometer,
  Fan,
  Construction,
  CarFront,
  Cog,
  Plane,
  Send,
  DnaOff,
  CloudRain,
  Orbit,
  Search,
  Apple,
  PlaneTakeoff,
  RollerCoaster,
  Gauge,
  NotebookPen,
  Wind,
  Atom,
  Utensils,
  Waves,
  ScanEye,
  Fish,
  Zap,
  Ruler,
  Package,
  Gamepad2,
  Pickaxe,
  Target,
  CloudSun,
  Rocket,
  FlaskRound,
} from 'lucide-react';
import { eventsForDivision, type Division } from '@/lib/events';
import { groupBySlot } from './landing-data';

const icons: Record<string, LucideIcon> = {
  'anatomy-and-physiology': HeartPulse,
  forensics: Fingerprint,
  'engineering-cad': Box,
  'disease-detectives': Microscope,
  'remote-sensing': Satellite,
  codebusters: Binary,
  botany: Sprout,
  astronomy: Telescope,
  'experimental-design': TestTubes,
  'rocks-and-minerals': Gem,
  'chemistry-lab': FlaskConical,
  'water-quality': Droplets,
  'circuit-lab': CircuitBoard,
  'protein-modeling': Network,
  'designer-genes': Dna,
  'dynamic-planet': Mountain,
  thermodynamics: Thermometer,
  hovercraft: Fan,
  boomilever: Construction,
  'electric-vehicle': CarFront,
  'mission-possible': Cog,
  'wright-stuff': Plane,
  'ping-pong-parachute': Send,
  heredity: DnaOff,
  meteorology: CloudRain,
  'solar-system': Orbit,
  'crime-busters': Search,
  'food-science': Apple,
  'elastic-launched-gliders': PlaneTakeoff,
  'roller-coaster': RollerCoaster,
  scrambler: Gauge,
  'write-it-do-it': NotebookPen,
  aerodynamics: Wind,
  'a-matter-of-matter': Atom,
  'chew-the-fat': Utensils,
  'crave-the-wave': Waves,
  crimebusters: ScanEye,
  'deep-blue-sea': Fish,
  'fast-facts': Zap,
  'metric-mastery': Ruler,
  'mystery-packaging': Package,
  progamers: Gamepad2,
  'rock-hound': Pickaxe,
  'tennis-ball-catapult': Target,
  'weather-permitting': CloudSun,
  'shelby-jacobs-rocketry': Rocket,
  'professor-jensens-potions': FlaskRound,
};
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
  const Icon = icons[id] ?? Atom;
  return (
    <span
      className="bloom-tile"
      data-slot={event.slot}
      data-progress={pct}
      aria-hidden={decorative || undefined}
      title={event.name}
    >
      <small>{event.number}</small>
      <Icon className="element-icon" size={17} aria-hidden="true" />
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
