import { Link } from 'react-router-dom';

export function Brand() {
  return (
    <Link to="/login" className="brand" aria-label="Housing Scheme Management System home">
      <img src="/images/logo.svg" alt="" width="44" height="44" />
      <span className="brand-text">
        <strong>Housing Scheme</strong>
        <small>Management System</small>
      </span>
    </Link>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true" />
      <div className="auth-overlay" aria-hidden="true" />

      <div className="auth-shell">
        <aside className="auth-hero">
          <Brand />
          <div className="hero-copy">
            <h2>Modern living, managed simply.</h2>
            <p>
              Manage plots, maintenance, payments and community notices for your housing society — all in one secure place.
            </p>
            <ul className="hero-points">
              <li>Plot &amp; resident records</li>
              <li>Maintenance &amp; billing</li>
              <li>Community announcements</li>
            </ul>
          </div>
          <p className="hero-footer">© {new Date().getFullYear()} Housing Scheme Management System</p>
        </aside>

        <main className="auth-main">
          <div className="auth-card">
            <div className="auth-card-brand">
              <Brand />
            </div>
            <header className="auth-card-header">
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </header>
            {children}
            {footer && <div className="auth-footer">{footer}</div>}
          </div>
        </main>
      </div>
    </div>
  );
}
