import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { readingList } = useReadingList();
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('library_user') || 'null'); } catch { return null; }
  });

  useEffect(() => {
    const syncUser = () => {
      try { setUser(JSON.parse(localStorage.getItem('library_user') || 'null')); } catch { setUser(null); }
    };
    window.addEventListener('library-auth-changed', syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      window.removeEventListener('library-auth-changed', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem('library_access_token');
    localStorage.removeItem('library_user');
    setUser(null);
    window.dispatchEvent(new Event('library-auth-changed'));
  }

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" to="/" aria-label="Library home">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span className="brand-copy"><strong>the library</strong><small>READ · EXPLORE · GROW</small></span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <NavLink to="/" className="nav-link">Browse books</NavLink>
          <NavLink to="/reading-list" className="nav-link reading-count" aria-label={`Reading list, ${readingList.length} saved books`} aria-live="polite">Reading list <strong>{readingList.length}</strong></NavLink>
          <NavLink to="/booking" className="nav-link">Book a space</NavLink>
          {user ? <>
            <span className="nav-user">Hi, {user.name?.split(' ')[0] || 'reader'}</span>
            <button className="nav-auth-button" type="button" onClick={handleLogout}>Log out</button>
          </> : <>
            <NavLink to="/login" className="nav-auth-link">Log in</NavLink>
            <NavLink to="/register" className="nav-auth-link nav-register">Join</NavLink>
          </>}
        </nav>
      </div>
    </header>
  );
}
