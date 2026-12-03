import ModeSwitcher from './ModeSwitcher';
import NotificationBell from './NotificationBell';
import UserMenu from './UserMenu';

export default function Navbar({
  user,
  mode,
  onModeChange,
  onMenuClick,
  onLogout,
  loading,
}) {
  return (
    <header className="user-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Open sidebar"
        >
          ☰
        </button>

        <div>
          <h3>{mode === 'buyer' ? 'Property Marketplace' : 'Seller Studio'}</h3>
          <p>
            {mode === 'buyer'
              ? 'Discover, search & connect with property owners'
              : 'Post listings, manage properties & respond to inquiries'}
          </p>
        </div>
      </div>

      <div className="navbar-right">
        <ModeSwitcher mode={mode} onChange={onModeChange} />

        <NotificationBell />

        <UserMenu
          user={user}
          onLogout={onLogout}
          loading={loading}
        />
      </div>
    </header>
  );
}