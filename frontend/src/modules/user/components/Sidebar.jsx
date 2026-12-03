import { NavLink } from 'react-router-dom';
import '../styles/sidebar.css';

const buyerMenuItems = [
  { name: 'Property Feed', path: '/dashboard', icon: '⌂', end: true },
  { name: 'Explore Nearby', path: '/dashboard/nearby', icon: '◉' },
  { name: 'Search Properties', path: '/dashboard/search', icon: '⌕' },
  { name: 'Saved Properties', path: '/dashboard/saved', icon: '♡' },
  { name: 'My Inquiries', path: '/dashboard/inquiries', icon: '✉' },
  { name: 'Legacy Plots', path: '/dashboard/plots', icon: '▦' },
  { name: 'My Profile', path: '/dashboard/profile', icon: '♙' },
];

const sellerMenuItems = [
  { name: 'Seller Overview', path: '/dashboard/seller', icon: '⌂', end: true },
  { name: 'Create Listing', path: '/dashboard/seller/create', icon: '+' },
  { name: 'My Listings', path: '/dashboard/seller/listings', icon: '▤' },
  { name: 'Buyer Inquiries', path: '/dashboard/seller/inquiries', icon: '✉' },
  { name: 'My Profile', path: '/dashboard/profile', icon: '♙' },
];

export default function Sidebar({ isOpen, onClose, mode }) {
  const menuItems = mode === 'seller' ? sellerMenuItems : buyerMenuItems;

  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside className={`user-sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">H</div>
          <div>
            <h2>Housing<span>Market</span></h2>
            <small>{mode === 'buyer' ? 'Buyer & Renter Mode' : 'Seller & Landlord Mode'}</small>
          </div>
        </div>

        <div className="sidebar-section-title">
          {mode === 'buyer' ? 'DISCOVER & BUY' : 'MANAGE LISTINGS'}
        </div>

        <nav className="sidebar-navigation">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              onClick={onClose}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-icon">✓</div>
          <div>
            <strong>{mode === 'buyer' ? 'Buyer Account' : 'Seller Account'}</strong>
            <small>Switch roles anytime at top-right</small>
          </div>
        </div>
      </aside>
    </>
  );
}