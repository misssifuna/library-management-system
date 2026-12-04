import { Link } from 'react-router-dom';

function getInitials(title = '') {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export default function BookCard({ book }) {
  const hue = (Number(book.id) * 43 + 158) % 360;
  const coverStyle = { '--cover-hue': hue };

  return (
    <article className="book-card">
      <Link
        className="book-card-link"
        to={'/books/' + book.id}
        aria-label={'View details for ' + book.title}
      >
        <div className="book-cover" style={coverStyle} aria-hidden="true">
          <span className="cover-rule" />
          <span className="cover-monogram">{getInitials(book.title)}</span>
          <span className="cover-caption">FROM THE LIBRARY</span>
        </div>
        <div className="book-card-body">
          <span className="book-genre">{book.genre?.name || 'Uncategorised'}</span>
          <h3>{book.title}</h3>
          <p className="book-author">by {book.author}</p>
          <div className="book-card-bottom">
            <span className="book-stock">
              {Number(book.totalCopies) === 1 ? '1 copy' : (book.totalCopies + ' copies')}
            </span>
            <span className="card-arrow" aria-hidden="true">↗</span>
          </div>
        </div>
      </Link>
    </article>
  );
}