import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

import { api } from '../../../lib/api';
import { friendlyAuthError } from '../../../lib/authErrors';

import '../styles/user-layout.css';

export default function UserLayout() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [mode, setMode] = useState(() => localStorage.getItem('user_market_mode') || 'buyer');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api.me()
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch(() => {
        if (active) {
          navigate('/login', { replace: true });
        }
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleModeChange = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    localStorage.setItem('user_market_mode', nextMode);
    navigate(nextMode === 'seller' ? '/dashboard/seller' : '/dashboard');
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    setError('');

    try {
      await api.logout();

      navigate('/login', {
        replace: true,
        state: { message: 'You have been logged out.' },
      });
    } catch (err) {
      setError(friendlyAuthError(err));
      setLogoutLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="user-loading">
        <div className="user-spinner" />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        mode={mode}
      />

      <div className="user-main">
        <Navbar
          user={user}
          mode={mode}
          onModeChange={handleModeChange}
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          onLogout={handleLogout}
          loading={logoutLoading}
        />

        <main className="user-content">
          {error && (
            <div className="dashboard-error">
              {error}
            </div>
          )}

          <Outlet context={{ user, mode, setMode }} />
        </main>
      </div>
    </div>
  );
}