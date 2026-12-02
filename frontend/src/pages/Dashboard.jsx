import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import Alert from '../components/Alert';
import { api } from '../lib/api';
import { friendlyAuthError } from '../lib/authErrors';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .me()
      .then((data) => setUser(data.user))
      .catch(() => navigate('/login', { replace: true }));
  }, [navigate]);

  const handleLogout = async () => {
    setLoading(true);
    setError('');
    try {
      await api.logout();
      navigate('/login', { replace: true, state: { message: 'You have been logged out.' } });
    } catch (err) {
      setError(friendlyAuthError(err));
      setLoading(false);
    }
  };

  const name = user?.fullName || 'Resident';

  return (
    <AuthLayout title={`Welcome, ${name}!`} subtitle="You are signed in to the Housing Scheme Management System.">
      {error && <Alert type="error">{error}</Alert>}
      <div className="dash-meta">
        <div>
          <span>Email: </span>
          {user?.email ?? '…'}
        </div>
        <div>
          <span>Account ID: </span>
          {user?.id ? `${user.id.slice(0, 8)}…` : '…'}
        </div>
      </div>
      <button type="button" className="btn btn-accent" style={{ width: '100%' }} onClick={handleLogout} disabled={loading}>
        {loading ? 'Logging out…' : 'Log out'}
      </button>
    </AuthLayout>
  );
}
