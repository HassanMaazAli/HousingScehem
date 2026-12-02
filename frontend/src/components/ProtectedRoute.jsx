import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from '../lib/api';

// Wraps private pages. Asks the backend who is logged in; redirects to /login if nobody.
export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const [status, setStatus] = useState('checking'); // checking | in | out

  useEffect(() => {
    let active = true;
    api
      .me()
      .then(() => active && setStatus('in'))
      .catch(() => active && setStatus('out'));
    return () => {
      active = false;
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="fullscreen-center">
        <span className="spinner spinner-lg" aria-label="Loading" />
      </div>
    );
  }
  if (status === 'out') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
