
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { api } from '../../../lib/api';
import LocationBar from '../components/LocationBar';
import LocationPickerMap from '../components/LocationPickerMap';
import PropertyCard from '../components/PropertyCard';
import {
  detectBrowserLocation,
  getSavedLocation,
  saveLocation,
} from '../services/locationService';

const PAGE_SIZE = 20;

const DEFAULT_LOCATION = {
  name: 'Kamra',
  city: 'Kamra',
  lat: null,
  lng: null,
};

export default function BuyerHome() {
  const outletContext = useOutletContext() || {};
  const user = outletContext.user || null;

  const routeLocation = useLocation();
  const isNearMePage = routeLocation.pathname.endsWith('/nearby');

  const [userLoc, setUserLoc] = useState(() => {
    return getSavedLocation() || DEFAULT_LOCATION;
  });

  const [nearMeRadiusKm, setNearMeRadiusKm] = useState(0.1);
  const [showMapPicker, setShowMapPicker] = useState(false);

  const [purpose, setPurpose] = useState('');
  const [properties, setProperties] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  // Automatically detect GPS location on Near Me page
  useEffect(() => {
    if (!isNearMePage) return;

    let active = true;

    detectBrowserLocation()
      .then((gps) => {
        if (!active) return;

        const current = {
          name: 'My Current GPS Location',
          city: userLoc?.city || 'Kamra',
          lat: gps.lat,
          lng: gps.lng,
        };

        setUserLoc(current);
      })
      .catch(() => {
        // Use saved location if GPS is unavailable
      });

    return () => {
      active = false;
    };
  }, [isNearMePage]);

  // Load property feed
  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');
    setProperties([]);
    setHasMore(false);

    const params = {
      lat: userLoc?.lat ?? undefined,
      lng: userLoc?.lng ?? undefined,
      city: userLoc?.city || 'Kamra',
      purpose,
      radiusKm: isNearMePage ? nearMeRadiusKm : 500,
      strictRadius: isNearMePage ? 'true' : 'false',
      limit: PAGE_SIZE,
      offset: 0,
    };

    api.getPropertyFeed(params)
      .then((data) => {
        if (!active) return;

        const items = data.properties || [];
        const total = typeof data.total === 'number'
          ? data.total
          : items.length;

        setProperties(items);
        setTotalCount(total);
        setHasMore(
          Boolean(data.has_more ?? items.length < total)
        );
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load feed.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userLoc, purpose, isNearMePage, nearMeRadiusKm]);

  // Load more properties
  const handleShowMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    setError('');

    try {
      const nextOffset = properties.length;

      const data = await api.getPropertyFeed({
        lat: userLoc?.lat ?? undefined,
        lng: userLoc?.lng ?? undefined,
        city: userLoc?.city || 'Kamra',
        purpose,
        radiusKm: isNearMePage ? nearMeRadiusKm : 500,
        strictRadius: isNearMePage ? 'true' : 'false',
        limit: PAGE_SIZE,
        offset: nextOffset,
      });

      const nextItems = data.properties || [];

      setProperties((prev) => {
        const seen = new Set(prev.map((p) => p.id));

        const uniqueNew = nextItems.filter(
          (p) => !seen.has(p.id)
        );

        const merged = [...prev, ...uniqueNew];

        const total = typeof data.total === 'number'
          ? data.total
          : merged.length;

        setTotalCount(total);

        setHasMore(
          Boolean(
            data.has_more ??
            (nextItems.length === PAGE_SIZE && merged.length < total)
          )
        );

        return merged;
      });
    } catch (err) {
      setError(err.message || 'Could not load more properties.');
    } finally {
      setLoadingMore(false);
    }
  }, [
    loadingMore,
    hasMore,
    properties.length,
    userLoc,
    purpose,
    isNearMePage,
    nearMeRadiusKm,
  ]);

  // Save or remove favorite
  const handleToggleSave = useCallback(async (propertyId) => {
    try {
      const res = await api.toggleFavorite(propertyId);

      setProperties((prev) =>
        prev.map((p) =>
          p.id === propertyId
            ? { ...p, is_saved: res.saved }
            : p
        )
      );
    } catch (err) {
      console.error('Favorite toggle failed:', err.message);
    }
  }, []);

  // Safe coordinates display
  const coordinatesAvailable =
    userLoc?.lat != null && userLoc?.lng != null;

  return (
    <div className="buyer-feed-container">

      {isNearMePage ? (
        <div className="location-banner">
          <div>
            <span className="location-label">
              LIVE GPS · NEAR ME RADAR
            </span>

            <h2 className="location-title">
              Properties within {
                nearMeRadiusKm < 1
                  ? `${nearMeRadiusKm * 1000} meters`
                  : `${nearMeRadiusKm} km`
              } of you
            </h2>

            <small style={{ color: '#64748b' }}>
              Current Coordinates: {
                coordinatesAvailable
                  ? `${Number(userLoc.lat).toFixed(5)}, ${Number(userLoc.lng).toFixed(5)}`
                  : 'Location not selected'
              }
            </small>
          </div>

          <div style={{
            display: 'flex',
            gap: '6px',
            flexWrap: 'wrap',
          }}>
            {[
              { label: '100 m', km: 0.1 },
              { label: '500 m', km: 0.5 },
              { label: '2 km', km: 2 },
              { label: '10 km', km: 10 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                className={`feed-tab ${
                  nearMeRadiusKm === opt.km ? 'active' : ''
                }`}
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
              {showMapPicker
                ? 'Hide Target Map Picker'
                : '🗺️ Choose Target Area on Map (e.g. Attock, Air Uni Kamra)'}
            </button>

            {showMapPicker && (
              <div style={{ marginTop: '10px' }}>
                <LocationPickerMap
                  latitude={userLoc?.lat ?? undefined}
                  longitude={userLoc?.lng ?? undefined}
                  onSelectLocation={(picked) => {
                    const next = {
                      name:
                        picked.label ||
                        picked.area ||
                        picked.city ||
                        'Pinned Location',
                      city: picked.city || userLoc?.city || 'Kamra',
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

      {/* Property filters */}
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
          className={`feed-tab ${
            purpose === 'sale' ? 'active' : ''
          }`}
          onClick={() => setPurpose('sale')}
        >
          For Sale
        </button>

        <button
          type="button"
          className={`feed-tab ${
            purpose === 'rent' ? 'active' : ''
          }`}
          onClick={() => setPurpose('rent')}
        >
          For Rent
        </button>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="feed-empty-state">
          <p>
            Finding properties around {userLoc?.name || 'Kamra'}...
          </p>
        </div>
      ) : properties.length === 0 ? (
        <div className="feed-empty-state">
          <h3>
            {isNearMePage
              ? `No properties listed within ${
                  nearMeRadiusKm < 1
                    ? `${nearMeRadiusKm * 1000} m`
                    : `${nearMeRadiusKm} km`
                }`
              : `No properties found near ${userLoc?.name || 'Kamra'}`}
          </h3>

          <p>
            {isNearMePage
              ? 'Try expanding the Near Me radius above to 500 m or 2 km.'
              : 'Try picking another city on the map or switch to Seller mode to post the first listing here.'}
          </p>
        </div>
      ) : (
        <>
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

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            marginTop: '24px',
            paddingBottom: '20px',
          }}>
            <small style={{ color: '#64748b' }}>
              Showing {properties.length} of {
                totalCount || properties.length
              } properties
            </small>

            {hasMore && (
              <button
                type="button"
                className="search-submit-btn"
                onClick={handleShowMore}
                disabled={loadingMore}
                style={{ minWidth: '180px' }}
              >
                {loadingMore ? 'Loading more...' : 'Show More'}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
