import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../../../lib/api';
import { getSavedLocation, saveLocation } from '../services/locationService';
import LocationSelector from '../components/LocationSelector';
import PropertyCard from '../components/PropertyCard';
import '../styles/buyer-home.css';

export default function BuyerHome() {
  const { user, setMode } = useOutletContext();

  const [location, setLocation] = useState(getSavedLocation);
  const [radiusKm, setRadiusKm] = useState(500);
  const [purpose, setPurpose] = useState('');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getPropertyFeed({
        lat: location?.lat,
        lng: location?.lng,
        city: location?.city,
        radiusKm,
        purpose,
      });
      setProperties(data.properties || []);
    } catch (err) {
      setError(err.message || 'Could not load properties.');
    } finally {
      setLoading(false);
    }
  }, [location, radiusKm, purpose]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleLocationChange = (nextLoc) => {
    setLocation(nextLoc);
    saveLocation(nextLoc);
  };

  const handleToggleSave = async (propertyId) => {
    setProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? { ...p, is_saved: !p.is_saved } : p))
    );
    try {
      await api.toggleFavoriteProperty(propertyId);
    } catch {
      loadFeed();
    }
  };

  return (
    <div className="buyer-feed-container">
      {/* Quick Seller Post Prompt Bar */}
      <div className="create-post-prompt">
        <div className="prompt-avatar">
          {(user?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
        </div>
        <button
          type="button"
          className="prompt-input-btn"
          onClick={() => {
            localStorage.setItem('user_market_mode', 'seller');
            setMode('seller');
            window.location.href = '/dashboard/seller/create';
          }}
        >
          Have a house, plot, or shop to sell or rent out? Create a property post...
        </button>
      </div>

      {/* Location & Radius Bar */}
      <LocationSelector
        location={location}
        onLocationChange={handleLocationChange}
        radiusKm={radiusKm}
        onRadiusChange={setRadiusKm}
      />

      {/* Feed Purpose Tabs */}
      <div className="feed-tabs">
        <button
          type="button"
          className={`feed-tab ${purpose === '' ? 'active' : ''}`}
          onClick={() => setPurpose('')}
        >
          All Listings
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
        <div className="feed-empty-state">Loading nearby properties...</div>
      ) : properties.length === 0 ? (
        <div className="feed-empty-state">
          <h3>No properties found within {radiusKm} km</h3>
          <p>Try expanding your search radius or switching to Seller mode to post the first listing in this area.</p>
        </div>
      ) : (
        <div className="feed-stream">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}