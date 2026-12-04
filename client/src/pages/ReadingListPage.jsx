import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

  return (
    <main className="reading-list-page page-shell">
      <div className="reading-list-heading">
        <p className="eyebrow">YOUR PERSONAL SHELF</p>
        <h1>My reading list</h1>
        <p>{readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved for later.</p>
      </div>

      {readingList.length === 0 ? (
        <section className="state-panel reading-list-empty">
          <span className="state-symbol" aria-hidden="true">L</span>
          <h2>Your reading list is empty.</h2>
          <p>Browse the collection and save books you'd like to read.</p>
          <Link className="button button-primary" to="/">Browse books</Link>
        </section>
      ) : (
        <>
          <div className="reading-list-items">
            {readingList.map((book) => (
              <article className="reading-list-item" key={book.id}>
                <div>
                  <p className="eyebrow">{book.genre?.name || 'FROM THE LIBRARY'}</p>
                  <h2>{book.title}</h2>
                  <p>by {book.author}</p>
                </div>
                <div className="reading-list-actions">
                  <Link className="back-link" to={'/books/' + book.id}>View book ↗</Link>
                  <button className="reading-list-remove" type="button" onClick={() => removeBook(book.id)}>Remove</button>
                </div>
              </article>
            ))}
          </div>
          <button className="reading-list-remove" type="button" onClick={clearList} style={{marginTop:'20px'}}>Clear reading list</button>
        </>
      )}
    </main>
  );
}
