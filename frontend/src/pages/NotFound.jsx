import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';

export default function NotFound() {
  return (
    <AuthLayout title="Page not found" subtitle="The page you are looking for doesn't exist.">
      <div className="status-actions">
        <Link to="/login" className="btn btn-primary btn-link">
          Go to Login
        </Link>
      </div>
    </AuthLayout>
  );
}
