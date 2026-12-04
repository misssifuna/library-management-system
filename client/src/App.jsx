import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';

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
    <ReadingListProvider>
      <div className="app">
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/reading-list" element={<ReadingListPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/booking" element={<ProtectedRoute><SpaceBookingPage /></ProtectedRoute>} />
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
    </ReadingListProvider>
  );
}
