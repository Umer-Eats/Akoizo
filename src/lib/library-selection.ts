import { AppError } from './domain.ts';

// Keep each event paired with its division, including when the same id exists in both.
export function librarySelection(selection: string | null) {
  if (!selection) return { sql: '', values: [] as string[] };
  const keys = [...new Set(selection.split(','))];
  if (keys.length > 64) throw new AppError(400, 'Too many events.');
  const values: string[] = [];
  const clauses = keys.map((key) => {
    if (!/^[BC]:[a-zA-Z0-9_-]{1,100}$/.test(key))
      throw new AppError(400, 'Invalid event selection.');
    values.push(...key.split(':'));
    return '(division=? AND event_id=?)';
  });
  return { sql: 'AND (' + clauses.join(' OR ') + ')', values };
}
