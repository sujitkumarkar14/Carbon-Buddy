import { useEffect, useId, useRef, useState } from 'react';
import {
  fetchPlaceSuggestions,
  resolvePlaceById,
  type PlaceSuggestion,
} from '@/lib/google/placesClient';
import type { PlaceSelection } from '@/types/doorToDoor';

interface PlacesSearchInputProps {
  label: string;
  defaultValue: string;
  placeholder?: string;
  onPlaceSelected: (place: PlaceSelection) => void;
}

export const PlacesSearchInput = ({
  label,
  defaultValue,
  placeholder = 'Search for a place…',
  onPlaceSelected,
}: PlacesSearchInputProps) => {
  const id = useId();
  const listId = `${id}-suggestions`;
  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const debounceRef = useRef<number | null>(null);
  const skipDebounceRef = useRef(false);

  useEffect(() => {
    if (skipDebounceRef.current) {
      skipDebounceRef.current = false;
      return;
    }
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      debounceRef.current = window.setTimeout(() => {
        setSuggestions([]);
        setOpen(false);
        setLoading(false);
      }, 0);
      return () => {
        if (debounceRef.current) window.clearTimeout(debounceRef.current);
      };
    }
    debounceRef.current = window.setTimeout(() => {
      setLoading(true);
      setError('');
      void fetchPlaceSuggestions(trimmed)
        .then((items) => {
          setSuggestions(items);
          setOpen(items.length > 0);
        })
        .catch(() => setError('Place search unavailable. Check connection and try again.'))
        .finally(() => setLoading(false));
    }, 250);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [query]);

  const pickSuggestion = (item: PlaceSuggestion): void => {
    skipDebounceRef.current = true;
    setQuery(item.label);
    setOpen(false);
    setSuggestions([]);
    void resolvePlaceById(item.placeId, item.label)
      .then((place) => {
        if (place) onPlaceSelected(place);
        else onPlaceSelected({ label: item.label, placeId: item.placeId });
      })
      .catch(() => onPlaceSelected({ label: item.label, placeId: item.placeId }));
  };

  return (
    <div key={defaultValue} className="relative space-y-1">
      <label htmlFor={id} className="text-label-md text-on-surface-variant">
        {label}
      </label>
      <input
        id={id}
        type="text"
        defaultValue={defaultValue}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-3 text-body-md text-on-surface transition-colors placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none dark:bg-inverse-surface dark:text-inverse-on-surface"
      />
      {loading ? (
        <p className="text-body-sm text-on-surface-variant" role="status">
          Searching places…
        </p>
      ) : (
        <p className="text-body-sm text-on-surface-variant">
          Live suggestions from Google Places API (server).
        </p>
      )}
      {error ? (
        <p className="text-body-sm text-confidence-estimate" role="alert">
          {error}
        </p>
      ) : null}
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-outline-variant bg-surface-container-lowest shadow-lg"
        >
          {suggestions.map((item) => (
            <li key={item.placeId} role="option">
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-body-sm hover:bg-surface-container"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pickSuggestion(item)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};
