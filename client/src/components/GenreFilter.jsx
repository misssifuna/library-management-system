import { useEffect, useState } from 'react';
import { apiGet } from '../lib/api.js';

export default function GenreFilter({ value, onChange }) {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        const result = await apiGet('/genres', { signal: controller.signal });
        if (!Array.isArray(result)) {
          throw new Error('The genre service returned an unexpected response.');
        }
        setGenres(result);
        setError('');
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError('Genre filters are temporarily unavailable.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  return (
    <div className="filter-control">
      <label htmlFor="genre-filter">Browse by genre</label>
      <select
        id="genre-filter"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={loading || genres.length === 0}
      >
        <option value="">All genres</option>
        {genres.map((genre) => (
          <option key={genre.id} value={genre.id}>
            {genre.name}
          </option>
        ))}
      </select>
      {error && <span className="filter-hint" role="status">{error}</span>}
    </div>
  );
}