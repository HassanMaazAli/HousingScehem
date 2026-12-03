
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function UserMenu({ user, onLogout, loading }) {
  const [isOpen, setIsOpen] = useState(false);

  const userName =
    user?.fullName || user?.name || 'Resident';

  const initial = userName.charAt(0).toUpperCase();

  return (
    <div className="user-menu-wrapper">
      <button
        type="button"
        className="navbar-user user-menu-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <div className="user-avatar">{initial}</div>

        <div className="navbar-user-info">
          <strong>{userName}</strong>
          <small>Resident</small>
        </div>

        <span className="user-menu-arrow">
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {isOpen && (
        <div className="user-menu-dropdown">
          <div className="user-menu-heading">
            <strong>{userName}</strong>
            <small>{user?.email || 'Resident Account'}</small>
          </div>

          <Link
            to="/dashboard/profile"
            className="user-menu-link"
            onClick={() => setIsOpen(false)}
          >
            <span>♙</span>
            My Profile
          </Link>

          <button
            type="button"
            className="user-menu-logout"
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            disabled={loading}
          >
            <span>↪</span>
            {loading ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      )}
    </div>
  );
}
