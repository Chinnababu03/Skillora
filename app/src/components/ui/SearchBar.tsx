import { Search, X } from 'lucide-react';
import { useRef, useState } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search…',
  debounceMs = 250,
  className = '',
}: SearchBarProps) {
  // localValue drives the input; it starts from the external value.
  // When the external value is reset to '' (e.g. parent clears search),
  // we detect the change here and reset local state inline — no effect needed.
  const [localValue, setLocalValue] = useState(value);
  const prevExternalRef = useRef(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Synchronise when parent resets the value (e.g. clear button outside the component).
  // Doing this during render avoids a stale frame and doesn't trigger an extra paint.
  if (value !== prevExternalRef.current && value !== localValue) {
    prevExternalRef.current = value;
    setLocalValue(value);
  } else {
    prevExternalRef.current = value;
  }

  function handleChange(next: string) {
    setLocalValue(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onChange(next), debounceMs);
  }

  function handleClear() {
    setLocalValue('');
    if (timerRef.current) clearTimeout(timerRef.current);
    onChange('');
  }

  return (
    <div className={`relative flex items-center ${className}`}>
      <Search
        className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        value={localValue}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-9 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
      />
      {localValue ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={handleClear}
          className="absolute right-3 rounded text-text-muted hover:text-text"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
