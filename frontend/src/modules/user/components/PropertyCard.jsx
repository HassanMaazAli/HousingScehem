import { memo } from 'react';
import { Link } from 'react-router-dom';
import '../styles/property-card.css';

function formatPkr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 'PKR 0';
  if (num >= 10000000) return `PKR ${(num / 10000000).toFixed(2).replace(/\.00$/, '')} Crore`;
  if (num >= 100000) return `PKR ${(num / 100000).toFixed(2).replace(/\.00$/, '')} Lakh`;
  return `PKR ${num.toLocaleString()}`;
}

function timeAgo(dateStr) {
  const diffSec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

function PropertyCard({ property, onToggleSave }) {
  const images = property.property_images || [];
  const cover =
    images.find((img) => img.is_cover)?.image_url ||
    images[0]?.image_url ||
    null;

  return (
    <article className="feed-post-card">
      <div className="post-header">
        <div className="post-author">
          <div className="post-avatar">
            {(property.contact_name || property.city || 'P').charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{property.contact_name || 'Property Owner'}</strong>
            <small>
              {property.area}, {property.city}
              {property.society ? ` · ${property.society}` : ''} · {timeAgo(property.created_at)}
            </small>
          </div>
        </div>

        <div className="post-badges">
          <span className={`purpose-badge ${property.purpose}`}>
            {property.purpose === 'rent' ? 'For Rent' : 'For Sale'}
          </span>
          {property.distance_km !== null && property.distance_km !== undefined && (
            <span className="distance-badge">{property.distance_km} km away</span>
          )}
        </div>
      </div>

      <div className="post-body">
        <Link to={`/dashboard/properties/${property.id}`} className="post-title-link">
          <h3>{property.title}</h3>
        </Link>

        <div className="post-price-row">
          <span className="post-price">
            {formatPkr(property.price)}
            {property.purpose === 'rent' && <small> / month</small>}
          </span>
          <span className="post-size">
            {property.area_size} {property.area_unit} · {property.property_type}
          </span>
        </div>

        {property.description && (
          <p className="post-description">
            {property.description.length > 180
              ? `${property.description.slice(0, 180)}...`
              : property.description}
          </p>
        )}

        {(property.bedrooms > 0 || property.bathrooms > 0) && (
          <div className="post-specs">
            {property.bedrooms > 0 && <span>🛏 {property.bedrooms} Beds</span>}
            {property.bathrooms > 0 && <span>🛁 {property.bathrooms} Baths</span>}
            {property.floors > 0 && <span>🏢 {property.floors} Floor(s)</span>}
          </div>
        )}
      </div>

      {cover ? (
        <Link to={`/dashboard/properties/${property.id}`} className="post-media">
          <img
            src={cover}
            alt={property.title}
            loading="lazy"
            decoding="async"
          />
          {images.length > 1 && (
            <span className="photo-count-pill">+{images.length - 1} photos</span>
          )}
        </Link>
      ) : (
        <Link to={`/dashboard/properties/${property.id}`} className="post-media-placeholder">
          <span>{property.property_type.toUpperCase()} · {property.area_size} {property.area_unit}</span>
        </Link>
      )}

      <div className="post-actions">
        <button
          type="button"
          className={`post-action-btn ${property.is_saved ? 'saved' : ''}`}
          onClick={() => onToggleSave(property.id)}
        >
          {property.is_saved ? '♥ Saved' : '♡ Save'}
        </button>

        <Link to={`/dashboard/properties/${property.id}`} className="post-action-btn">
          View Details
        </Link>

        <a href={`tel:${property.contact_phone}`} className="post-action-btn primary">
          📞 Call Owner
        </a>
      </div>
    </article>
  );
}

export default memo(PropertyCard);