import { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import PropertyCard from '../components/PropertyCard';

export default function SavedProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSavedProperties()
      .then((data) => setProperties(data.properties || []))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleSave = async (propertyId) => {
    setProperties((prev) => prev.filter((p) => p.id !== propertyId));
    await api.toggleFavoriteProperty(propertyId);
  };

  return (
    <div className="buyer-feed-container">
      <div className="search-header">
        <h2>Saved Properties</h2>
        <p>Listings you bookmarked from the feed or search.</p>
      </div>

      {loading ? (
        <div className="feed-empty-state">Loading saved listings...</div>
      ) : properties.length === 0 ? (
        <div className="feed-empty-state">
          <h3>No saved properties yet</h3>
          <p>Tap "Save" on any property post in your feed to keep it here.</p>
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