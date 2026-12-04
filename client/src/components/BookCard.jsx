import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

function getInitials(title = '') {
  return title.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join('');
}
export default function BookCard({ book }) {
  const { readingList, addBook, removeBook } = useReadingList();
  const isSaved = readingList.some((item) => String(item.id) === String(book.id));
  const coverStyle = { '--cover-hue': (Number(book.id) * 43 + 158) % 360 };
  return (
    <article className="book-card">
      <Link className="book-card-link" to={'/books/' + book.id} aria-label={'View details for ' + book.title}>
        <div className="book-cover" style={coverStyle} aria-hidden="true">
          <span className="cover-rule" /><span className="cover-monogram">{getInitials(book.title)}</span><span className="cover-caption">FROM THE LIBRARY</span>
        </div>
        <div className="book-card-body">
          <span className="book-genre">{book.genre?.name || 'Uncategorised'}</span>
          <h3>{book.title}</h3><p className="book-author">by {book.author}</p>
          <div className="book-card-bottom">
            <span className="book-stock">{Number(book.totalCopies) === 1 ? '1 copy' : book.totalCopies + ' copies'}</span>
            <span className="card-arrow" aria-hidden="true">↗</span>
          </div>
        </div>
      </Link>
      <button className={isSaved ? 'reading-toggle is-saved' : 'reading-toggle'} type="button" aria-pressed={isSaved}
        onClick={() => (isSaved ? removeBook(book.id) : addBook(book))}>
        {isSaved ? '✓ In reading list · Remove' : '+ Add to reading list'}
      </button>
    </article>
  );
}
