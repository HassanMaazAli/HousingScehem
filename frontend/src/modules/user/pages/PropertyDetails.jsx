import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../../lib/api';

export default function PropertyDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getPropertyById(id)
      .then((data) => setProperty(data.property))
      .catch((err) => setError(err.message));
  }, [id]);

  const handleInquire = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.inquireProperty(id, { message, phone });
      setSent(true);
      setMessage('');
    } catch (err) {
      setError(err.message);
    }
  };

  if (error) return <div className="dashboard-error">{error}</div>;
  if (!property) return <div className="feed-empty-state">Loading property details...</div>;

  const images = property.property_images || [];

  return (
    <div className="buyer-feed-container">
      <Link to="/dashboard" style={{ color: '#142b46', fontWeight: 'bold', fontSize: '13px' }}>
        ← Back to Property Feed
      </Link>

      <div className="feed-post-card" style={{ marginTop: '14px', padding: '22px' }}>
        <span className={`purpose-badge ${property.purpose}`}>
          {property.purpose === 'rent' ? 'For Rent' : 'For Sale'}
        </span>

        <h2 style={{ margin: '12px 0 6px', color: '#142b46' }}>{property.title}</h2>
        <p style={{ margin: '0 0 14px', color: '#64748b', fontSize: '13px' }}>
          {property.area}, {property.city} {property.society ? `· ${property.society}` : ''}
        </p>

        <div className="post-price-row">
          <span className="post-price">PKR {Number(property.price).toLocaleString()}</span>
          <span className="post-size">
            {property.area_size} {property.area_unit} · {property.property_type}
          </span>
        </div>

        {images.length > 0 && (
          <div style={{ display: 'grid', gap: '10px', margin: '16px 0' }}>
            {images.map((img) => (
              <img
                key={img.id}
                src={img.image_url}
                alt={property.title}
                style={{ width: '100%', maxHeight: '380px', objectFit: 'cover', borderRadius: '10px' }}
              />
            ))}
          </div>
        )}

        {property.description && (
          <p style={{ lineHeight: 1.6, color: '#334155', fontSize: '14px' }}>{property.description}</p>
        )}

        {Array.isArray(property.facilities) && property.facilities.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '14px 0' }}>
            {property.facilities.map((fac) => (
              <span
                key={fac}
                style={{
                  background: '#f1f5f9',
                  color: '#142b46',
                  padding: '5px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                }}
              >
                ✓ {fac}
              </span>
            ))}
          </div>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid #e8edf3', margin: '20px 0' }} />

        <h4 style={{ margin: '0 0 10px', color: '#142b46' }}>
          Contact {property.contact_name || 'Owner'} ({property.contact_phone})
        </h4>

        {sent ? (
          <div style={{ padding: '12px', background: '#e6f4ea', color: '#1e7e34', borderRadius: '8px', fontSize: '13px' }}>
            Your inquiry has been sent to the property owner!
          </div>
        ) : (
          <form onSubmit={handleInquire} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input
              type="tel"
              placeholder="Your phone number (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid #d8e0ea' }}
            />
            <textarea
              rows={3}
              required
              placeholder="Hi, I am interested in this property. Is it still available?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid #d8e0ea' }}
            />
            <button type="submit" className="search-submit-btn">
              Send Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}