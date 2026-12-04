import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      onSearch(value.trim());
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [value, onSearch]);

  return (
    <label className="search-field">
      <span className="sr-only">Search by book title or author</span>
      <span className="search-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.2 4.2" />
        </svg>
      </span>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search a title or author..."
        autoComplete="off"
      />
      {value && (
        <button
          className="search-clear"
          type="button"
          aria-label="Clear search"
          onClick={() => setValue('')}
        >
          ×
        </button>
      )}
    </label>
  );
}