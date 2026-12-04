import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';

function NotFound() {
  return (
    <main className="not-found page-shell">
      <p className="eyebrow">404 · Page not found</p>
      <h1>This page is not on our shelves.</h1>
      <p>The address may be incorrect, or the page may have moved.</p>
      <Link className="button button-primary" to="/">Return to the catalog</Link>
    </main>
  );
}

export default function App() {
  return (
    <div className="app">
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand" to="/" aria-label="Library home">
            <span className="brand-mark" aria-hidden="true">L</span>
            <span className="brand-copy">
              <strong>the library</strong>
              <small>READ · EXPLORE · GROW</small>
            </span>
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            <Link to="/" className="nav-link">Browse books</Link>
            <a className="nav-note" href="#catalog-footer">A little more curiosity</a>
          </nav>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <footer className="site-footer" id="catalog-footer">
        <div className="site-footer-inner">
          <span className="footer-brand">the library<span>.</span></span>
          <p>A good book can take you somewhere new.</p>
          <span className="footer-meta">LIBRARY CATALOG</span>
        </div>
      </footer>
    </div>
  );
}