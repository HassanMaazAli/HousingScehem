
import { Link, useOutletContext } from 'react-router-dom';
import StatCard from '../components/StatCard';
import { useProfile } from '../hooks/useProfile';
import '../styles/dashboard.css';

const quickLinks = [
  {
    title: 'Explore Plots',
    description: 'Find available plots in the housing scheme.',
    icon: '▦',
    path: '/dashboard/plots',
  },
  {
    title: 'My Bookings',
    description: 'View and manage your plot bookings.',
    icon: '▤',
    path: '/dashboard/bookings',
  },
  {
    title: 'My Properties',
    description: 'View your registered properties.',
    icon: '⌂',
    path: '/dashboard/properties',
  },
  {
    title: 'My Payments',
    description: 'Check your payment information.',
    icon: '$',
    path: '/dashboard/payments',
  },
  {
    title: 'Announcements',
    description: 'Read the latest housing scheme updates.',
    icon: '◉',
    path: '/dashboard/announcements',
  },
  {
    title: 'Complaints & Support',
    description: 'Get help and submit your complaints.',
    icon: '?',
    path: '/dashboard/complaints',
  },
];

export default function Dashboard() {
  const { user } = useOutletContext();
  const { profile, loading, error } = useProfile();

  const userName =
    profile?.full_name ||
    user?.fullName ||
    user?.name ||
    'Resident';

  return (
    <div className="user-overview">

      <div className="dashboard-heading">
        <h1>Dashboard Overview</h1>
        <p>Manage your housing scheme activities from one place.</p>
      </div>

      <section className="dashboard-welcome-card">
        <div>
          <span className="welcome-label">RESIDENT PORTAL</span>
          <h2>Welcome back, {userName}!</h2>
          <p>
            Manage your bookings, properties, payments and stay
            updated with everything happening in your housing scheme.
          </p>
        </div>

        <div className="welcome-decoration">H</div>
      </section>

      {error && (
        <p role="alert">
          Could not load your profile: {error}
        </p>
      )}

      <h2 className="dashboard-section-heading">
        Your Account Summary
      </h2>

      <div className="dashboard-stats-grid">
        <StatCard
          title="My Bookings"
          value="—"
          description="Booking information"
          icon="▤"
        />

        <StatCard
          title="My Properties"
          value="—"
          description="Registered properties"
          icon="⌂"
          accent="#39856b"
        />

        <StatCard
          title="Pending Payments"
          value="—"
          description="Payment information"
          icon="$"
          accent="#d18a37"
        />

        <StatCard
          title="Available Plots"
          value="—"
          description="Explore available plots"
          icon="▦"
          accent="#5478bd"
        />
      </div>

      <h2 className="dashboard-section-heading">
        Quick Access
      </h2>

      <div className="quick-access-grid">
        {quickLinks.map((item) => (
          <Link
            to={item.path}
            className="quick-access-card"
            key={item.path}
          >
            <span>{item.icon}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </Link>
        ))}
      </div>

      <section className="dashboard-account-card">
        <h3>My Account Information</h3>

        {loading ? (
          <p>Loading account information...</p>
        ) : (
          <div className="account-information">
            <div>
              <span>Full Name</span>
              <strong>{userName}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{user?.email || 'Not available'}</strong>
            </div>

            <div>
              <span>Phone Number</span>
              <strong>{profile?.phone || 'Not added'}</strong>
            </div>

            <div>
              <span>Account ID</span>
              <strong>{user?.id || 'Not available'}</strong>
            </div>
          </div>
        )}
      </section>

    </div>
  );
}
