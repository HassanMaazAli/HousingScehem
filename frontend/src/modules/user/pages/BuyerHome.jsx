import { useEffect, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { api } from '../../../lib/api';
import LocationBar from '../components/LocationBar';
import LocationPickerMap from '../components/LocationPickerMap';
import PropertyCard from '../components/PropertyCard';
import { detectBrowserLocation, getSavedLocation, saveLocation } from '../services/locationService';

export default function BuyerHome() {
  const { user } = useOutletContext();
  const routeLocation = useLocation();
  const isNearMePage = routeLocation.pathname.endsWith('/nearby');

  const [userLoc, setUserLoc] = useState(() => getSavedLocation());
  const [nearMeRadiusKm, setNearMeRadiusKm] = useState(0.1); // 0.1 km = 100 meters
  const [showMapPicker, setShowMapPicker] = useState(false);

  const [purpose, setPurpose] = useState('');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // When opening "Near Me", automatically lock onto current GPS coordinates
  useEffect(() => {
    if (!isNearMePage) return;
    detectBrowserLocation()
      .then((gps) => {
        const current = {
          name: 'My Current GPS Location',
          city: userLoc.city || 'Kamra',
          lat: gps.lat,
          lng: gps.lng,
        };
        setUserLoc(current);
      })
      .catch(() => {
        // Fallback to saved coordinates if browser blocks GPS
      });
  }, [isNearMePage]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = {
      lat: userLoc?.lat,
      lng: userLoc?.lng,
      city: userLoc?.city,
      purpose,
      radiusKm: isNearMePage ? nearMeRadiusKm : 500,
      strictRadius: isNearMePage ? 'true' : 'false',
    };

    api.getPropertyFeed(params)
      .then((data) => {
        if (active) setProperties(data.properties || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load feed.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userLoc, purpose, isNearMePage, nearMeRadiusKm]);

  const handleToggleSave = async (propertyId) => {
    try {
      const res = await api.toggleFavorite(propertyId);
      setProperties((prev) =>
        prev.map((p) => (p.id === propertyId ? { ...p, is_saved: res.saved } : p))
      );
    } catch (err) {
      console.error('Favorite toggle failed:', err.message);
    }
  };

  return (
    <div className="buyer-feed-container">
      {isNearMePage ? (
        <div className="location-banner">
          <div>
            <span className="location-label">LIVE GPS · NEAR ME RADAR</span>
            <h2 className="location-title">
              Properties within {nearMeRadiusKm < 1 ? `${nearMeRadiusKm * 1000} meters` : `${nearMeRadiusKm} km`} of you
            </h2>
            <small style={{ color: '#64748b' }}>
              Current Coordinates: {Number(userLoc.lat).toFixed(5)}, {Number(userLoc.lng).toFixed(5)}
            </small>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { label: '100 m', km: 0.1 },
              { label: '500 m', km: 0.5 },
              { label: '2 km', km: 2 },
              { label: '10 km', km: 10 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                className={`feed-tab ${nearMeRadiusKm === opt.km ? 'active' : ''}`}
                onClick={() => setNearMeRadiusKm(opt.km)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <LocationBar
            location={userLoc}
            onLocationChange={(next) => {
              saveLocation(next);
              setUserLoc(next);
            }}
          />

          <div style={{ marginBottom: '12px' }}>
            <button
              type="button"
              className="gps-detect-btn"
              onClick={() => setShowMapPicker((prev) => !prev)}
            >
              {showMapPicker ? 'Hide Target Map Picker' : '🗺️ Choose Target Area on Map (e.g. Attock, Air Uni Kamra)'}
            </button>

            {showMapPicker && (
              <div style={{ marginTop: '10px' }}>
                <LocationPickerMap
                  latitude={userLoc.lat}
                  longitude={userLoc.lng}
                  onSelectLocation={(picked) => {
                    const next = {
                      name: picked.label || picked.area || picked.city || 'Pinned Location',
                      city: picked.city || userLoc.city,
                      lat: picked.lat,
                      lng: picked.lng,
                    };
                    saveLocation(next);
                    setUserLoc(next);
                  }}
                />
              </div>
            )}
          </div>
        </>
      )}

      <div className="feed-tabs">
        <button
          type="button"
          className={`feed-tab ${purpose === '' ? 'active' : ''}`}
          onClick={() => setPurpose('')}
        >
          All Posts
        </button>
        <button
          type="button"
          className={`feed-tab ${purpose === 'sale' ? 'active' : ''}`}
          onClick={() => setPurpose('sale')}
        >
          For Sale
        </button>
        <button
          type="button"
          className={`feed-tab ${purpose === 'rent' ? 'active' : ''}`}
          onClick={() => setPurpose('rent')}
        >
          For Rent
        </button>
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      {loading ? (
        <div className="feed-empty-state">
          <p>Finding properties around {userLoc.name}...</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="feed-empty-state">
          <h3>
            {isNearMePage
              ? `No properties listed within ${nearMeRadiusKm < 1 ? `${nearMeRadiusKm * 1000} m` : `${nearMeRadiusKm} km`}`
              : `No properties found near ${userLoc.name}`}
          </h3>
          <p>
            {isNearMePage
              ? 'Try expanding the Near Me radius above to 500 m or 2 km.'
              : 'Try picking another city on the map or switch to Seller mode to post the first listing here.'}
          </p>
        </div>
      ) : (
        <div className="feed-stream">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              currentUserId={user?.id}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}