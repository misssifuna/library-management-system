import { useEffect, useMemo, useState } from 'react';
import { apiGet } from '../lib/api.js';
import BookCard from './BookCard.jsx';

function BookSkeleton() {
  return (
    <div className="book-card skeleton-card" aria-hidden="true">
      <div className="skeleton-cover skeleton-pulse" />
      <div className="skeleton-copy">
        <span className="skeleton-line short skeleton-pulse" />
        <span className="skeleton-line long skeleton-pulse" />
        <span className="skeleton-line medium skeleton-pulse" />
      </div>
    </div>
  );
}

export default function BookGrid({ search, genreId, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooks() {
      setLoading(true);
      setError('');

      const params = new URLSearchParams({
        page: '1',
        limit: '100',
      });

      if (genreId) params.set('genreId', genreId);
      if (search) params.set('search', search);

      try {
        const result = await apiGet('/books?' + params.toString(), {
          signal: controller.signal,
        });

        if (!Array.isArray(result?.data)) {
          throw new Error('The catalog returned an unexpected response.');
        }

        setBooks(result.data);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setBooks([]);
          setError(requestError.message || 'We could not load the catalog.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [search, genreId]);

  const sortedBooks = useMemo(() => {
    return [...books].sort((first, second) => {
      const field = sortBy === 'author' ? 'author' : 'title';
      return (first[field] || '').localeCompare(second[field] || '', undefined, {
        sensitivity: 'base',
      });
    });
  }, [books, sortBy]);

  if (loading) {
    return (
      <section className="catalog-section" aria-live="polite" aria-busy="true">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">THE COLLECTION</p>
            <h2>Books for every kind of curious.</h2>
          </div>
          <span className="result-count">Loading catalog…</span>
        </div>
        <div className="book-grid">
          {Array.from({ length: 8 }, (_, index) => <BookSkeleton key={index} />)}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="catalog-section">
        <div className="state-panel state-error" role="alert">
          <span className="state-symbol">!</span>
          <h2>We couldn't reach the shelves.</h2>
          <p>{error}</p>
          <p className="state-help">
            Check that the NestJS API is running and VITE_API_URL points to it.
          </p>
          <button className="button button-primary" type="button" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="catalog-section" aria-live="polite">
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">THE COLLECTION</p>
          <h2>Books for every kind of curious.</h2>
        </div>
        <span className="result-count">
          {sortedBooks.length} {sortedBooks.length === 1 ? 'book' : 'books'} found
        </span>
      </div>

      {sortedBooks.length === 0 ? (
        <div className="state-panel state-empty">
          <span className="state-symbol">⌕</span>
          <h2>No books found just yet.</h2>
          <p>Try another title, author, or genre. Your next read may be one search away.</p>
        </div>
      ) : (
        <div className="book-grid">
          {sortedBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </section>
  );
}