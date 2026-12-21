type Option = { id: string; name: string; division: 'B' | 'C' };
export function LibraryEvents({
  events,
  value,
  onChange,
}: {
  events: Option[];
  value: string;
  onChange: (next: string) => void;
}) {
  const selected = value ? value.split(',') : [];
  return (
    <div className="library-events" role="group" aria-label="Filter by event">
      <div className="library-options">
        {(['C', 'B'] as const).map((division) => {
          const group = events.filter((e) => e.division === division);
          return (
            group.length > 0 && (
              <fieldset key={division}>
                <legend>Division {division}</legend>
                {group.map((e) => {
                  const key = division + ':' + e.id;
                  return (
                    <label key={key}>
                      <input
                        type="checkbox"
                        checked={selected.includes(key)}
                        onChange={(ev) =>
                          onChange(
                            (ev.target.checked
                              ? [...selected, key]
                              : selected.filter((v) => v !== key)
                            ).join(','),
                          )
                        }
                      />
                      <span>{e.name}</span>
                    </label>
                  );
                })}
              </fieldset>
            )
          );
        })}
        {selected.length > 0 && (
          <button type="button" className="text-link" onClick={() => onChange('')}>
            Show all events ({selected.length} selected)
          </button>
        )}
      </div>
    </div>
  );
}
