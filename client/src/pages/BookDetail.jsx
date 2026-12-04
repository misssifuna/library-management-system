import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiGet } from '../lib/api.js';

function formatDate(value) {
  if (!value) return 'Not provided';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not provided';
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      setLoading(true);
      setError('');
      setBook(null);

      try {
        const result = await apiGet('/books/' + encodeURIComponent(id), {
          signal: controller.signal,
        });
        setBook(result);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'We could not load this book.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <main className="detail-page page-shell" aria-live="polite" aria-busy="true">
        <Link className="back-link" to="/">← Back to the collection</Link>
        <div className="detail-loading">
          <div className="detail-cover-skeleton skeleton-pulse" />
          <div className="detail-copy-skeleton">
            <span className="skeleton-line short skeleton-pulse" />
            <span className="skeleton-line long skeleton-pulse" />
            <span className="skeleton-line medium skeleton-pulse" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !book) {
    return (
      <main className="detail-page page-shell">
        <Link className="back-link" to="/">← Back to the collection</Link>
        <div className="state-panel state-error" role="alert">
          <span className="state-symbol">!</span>
          <h1>We couldn't find that book.</h1>
          <p>{error || 'This book may have been removed from the catalog.'}</p>
          <Link className="button button-primary" to="/">Return to the catalog</Link>
        </div>
      </main>
    );
  }

  const hue = (Number(book.id) * 43 + 158) % 360;
  const coverStyle = { '--cover-hue': hue };

  return (
    <main className="detail-page page-shell">
      <Link className="back-link" to="/">← Back to the collection</Link>
      <article className="detail-layout">
        <div className="detail-visual">
          <div className="detail-cover book-cover" style={coverStyle} aria-hidden="true">
            <span className="cover-rule" />
            <span className="detail-cover-title">{book.title}</span>
            <span className="cover-caption">FROM THE LIBRARY</span>
          </div>
          <div className="detail-visual-note">A STORY IS A PLACE YOU CAN VISIT.</div>
        </div>

        <div className="detail-content">
          <p className="eyebrow">{book.genre?.name || 'LIBRARY COLLECTION'}</p>
          <h1>{book.title}</h1>
          <p className="detail-author">by {book.author}</p>
          <div className="detail-rule" />
          <p className="detail-intro">
            Every book opens a door. Explore this title's catalog details below, then return to the collection to discover another.
          </p>

          <dl className="detail-facts">
            <div>
              <dt>Genre</dt>
              <dd>{book.genre?.name || 'Not categorised'}</dd>
            </div>
            <div>
              <dt>Author</dt>
              <dd>{book.author}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn || 'Not provided'}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{book.publishedYear || 'Not provided'}</dd>
            </div>
            <div>
              <dt>Total copies</dt>
              <dd>{book.totalCopies}</dd>
            </div>
            <div>
              <dt>Added to catalog</dt>
              <dd>{formatDate(book.createdAt)}</dd>
            </div>
          </dl>

          <Link className="button button-primary detail-button" to="/">Continue browsing <span aria-hidden="true">→</span></Link>
        </div>
      </article>
    </main>
  );
}