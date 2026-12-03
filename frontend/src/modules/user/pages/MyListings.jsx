import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/api';

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getMyListings()
      .then((data) => setListings(data.properties || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.updatePropertyStatus(id, nextStatus);
      setListings((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property post permanently?')) return;
    try {
      await api.deleteProperty(id);
      setListings((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="search-page-container">
      <div
        className="search-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}
      >
        <div>
          <h2>My Property Listings</h2>
          <p>Manage your active posts, mark deals as sold or rented, or remove listings.</p>
        </div>

        <Link to="/dashboard/seller/create" className="search-submit-btn" style={{ textDecoration: 'none' }}>
          + Post New Property
        </Link>
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      {loading ? (
        <div className="feed-empty-state">Loading your listings...</div>
      ) : listings.length === 0 ? (
        <div className="feed-empty-state">
          <h3>You haven&apos;t posted any properties yet</h3>
          <p>Click &quot;Post New Property&quot; to publish your first house, plot, or commercial listing.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {listings.map((item) => {
            const cover =
              item.property_images?.find((img) => img.is_cover)?.image_url ||
              item.property_images?.[0]?.image_url;

            return (
              <div
                key={item.id}
                className="feed-post-card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '240px' }}>
                  {cover ? (
                    <img
                      src={cover}
                      alt={item.title}
                      style={{ width: '84px', height: '68px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '84px',
                        height: '68px',
                        borderRadius: '8px',
                        background: '#142b46',
                        color: '#e1b65e',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: '11px',
                        fontWeight: 'bold',
                      }}
                    >
                      {item.property_type.toUpperCase()}
                    </div>
                  )}

                  <div>
                    <Link to={`/dashboard/properties/${item.id}`} className="post-title-link">
                      <h4 style={{ margin: '0 0 4px', fontSize: '15px' }}>{item.title}</h4>
                    </Link>
                    <small style={{ color: '#64748b', display: 'block' }}>
                      {item.area}, {item.city} · {item.area_size} {item.area_unit} · PKR {Number(item.price).toLocaleString()}
                    </small>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '7px',
                      border: '1px solid #cbd5e1',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      color: item.status === 'active' ? '#1e7e34' : '#64748b',
                    }}
                  >
                    <option value="active">Active</option>
                    <option value="sold">Sold</option>
                    <option value="rented">Rented</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '7px',
                      border: '1px solid #fecaca',
                      background: '#fef2f2',
                      color: '#b91c1c',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}