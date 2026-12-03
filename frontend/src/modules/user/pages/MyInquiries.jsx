import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../../../lib/api';

export default function MyInquiries() {
  const { mode } = useOutletContext();
  const [tab, setTab] = useState(mode === 'seller' ? 'received' : 'sent');
  const [data, setData] = useState({ received: [], sent: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setTab(mode === 'seller' ? 'received' : 'sent');
  }, [mode]);

  useEffect(() => {
    api.getInquiries()
      .then((res) => setData({ received: res.received || [], sent: res.sent || [] }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const list = tab === 'received' ? data.received : data.sent;

  return (
    <div className="buyer-feed-container">
      <div className="search-header">
        <h2>Property Inquiries</h2>
        <p>Track messages from interested buyers or inquiries you sent to property owners.</p>
      </div>

      <div className="feed-tabs">
        <button
          type="button"
          className={`feed-tab ${tab === 'received' ? 'active' : ''}`}
          onClick={() => setTab('received')}
        >
          Received ({data.received.length})
        </button>
        <button
          type="button"
          className={`feed-tab ${tab === 'sent' ? 'active' : ''}`}
          onClick={() => setTab('sent')}
        >
          Sent ({data.sent.length})
        </button>
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      {loading ? (
        <div className="feed-empty-state">Loading inquiries...</div>
      ) : list.length === 0 ? (
        <div className="feed-empty-state">
          <h3>No {tab} inquiries yet</h3>
          <p>
            {tab === 'received'
              ? 'When buyers message you about your listings, they will appear here.'
              : 'Open any property in the feed to send an inquiry to the owner.'}
          </p>
        </div>
      ) : (
        <div className="feed-stream">
          {list.map((inq) => (
            <div key={inq.id} className="feed-post-card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Link
                  to={`/dashboard/properties/${inq.property_id}`}
                  className="post-title-link"
                  style={{ fontWeight: 'bold', fontSize: '15px' }}
                >
                  {inq.properties?.title || 'Property Listing'}
                </Link>
                <small style={{ color: '#64748b' }}>
                  {new Date(inq.created_at).toLocaleDateString()}
                </small>
              </div>

              <p style={{ margin: '0 0 10px', fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>
                &ldquo;{inq.message}&rdquo;
              </p>

              {inq.phone && (
                <a
                  href={`tel:${inq.phone}`}
                  style={{
                    display: 'inline-block',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    color: '#142b46',
                    background: '#fdf8ec',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    textDecoration: 'none',
                  }}
                >
                  📞 Call {inq.phone}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}