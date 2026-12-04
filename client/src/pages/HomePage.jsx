import { useCallback, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import GenreFilter from '../components/GenreFilter.jsx';
import SearchBar from '../components/SearchBar.jsx';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');

  const handleSearch = useCallback((nextSearch) => {
    setSearch(nextSearch);
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="hero-inner page-shell">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">A WORLD OF STORIES, ONE SHELF AWAY</p>
            <h1>Find a book.<br /><em>Find your next</em> <span>world.</span></h1>
            <p className="hero-description">
              Wander through the collection, follow a curiosity, and leave with a story worth keeping.
            </p>
            <a className="hero-link" href="#catalog">Explore the collection <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-book art-book-back"><span>THE ART OF<br />DISCOVERY</span></div>
            <div className="art-book art-book-front"><span>OPEN A<br />NEW CHAPTER</span><small>THE LIBRARY COLLECTION</small></div>
            <span className="art-star star-one">✳</span>
            <span className="art-star star-two">✳</span>
            <span className="art-note">your next favourite<br />is waiting here</span>
          </div>
        </div>
      </section>

      <section className="catalog-tools page-shell" id="catalog" aria-label="Catalog search and filters">
        <div className="tools-intro">
          <p className="eyebrow">START EXPLORING</p>
          <h2>What are you in the mood for?</h2>
        </div>
        <div className="tools-controls">
          <SearchBar onSearch={handleSearch} />
          <GenreFilter value={genreId} onChange={setGenreId} />
          <div className="filter-control sort-control">
            <label htmlFor="sort-books">Sort by</label>
            <select id="sort-books" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="title">Title</option>
              <option value="author">Author</option>
            </select>
          </div>
        </div>
      </section>

      <div className="page-shell">
        <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
      </div>
    </main>
  );
}