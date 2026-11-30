import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { count } = useReadingList();
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar__brand">Library Catalog</Link>
      <div className="navbar__links">
        <Link to="/">Books</Link>
        <Link to="/reading-list">Reading list ({count})</Link>
        <Link to="/book-space">Book a space</Link>
        {token ? (
          <>
            {user?.name && <span className="navbar__user">{user.name}</span>}
            <button type="button" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}