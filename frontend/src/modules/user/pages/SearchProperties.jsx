import { useState } from 'react';
import { api } from '../../../lib/api';
import { getSavedLocation, searchLocations } from '../services/locationService';
import PropertyCard from '../components/PropertyCard';
import '../styles/property-search.css';

export default function SearchProperties() {
  const savedLoc = getSavedLocation();

  const [filters, setFilters] = useState({
    city: savedLoc?.city || '',
    area: '',
    purpose: 'sale',
    property_type: '',
    min_price: '',
    max_price: '',
    area_size: '',
    area_unit: 'marla',
    radiusKm: 50,
  });

  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let lat = savedLoc?.lat;
      let lng = savedLoc?.lng;

      const locationQuery = [filters.area, filters.city].filter(Boolean).join(', ');
      if (locationQuery) {
        const matches = await searchLocations(locationQuery);
        if (matches.length > 0) {
          lat = matches[0].lat;
          lng = matches[0].lng;
        }
      }

      const data = await api.searchProperties({
        ...filters,
        lat,
        lng,
      });
      setResults(data.properties || []);
      setSearched(true);
    } catch (err) {
      setError(err.message || 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async (propertyId) => {
    setResults((prev) =>
      prev.map((p) => (p.id === propertyId ? { ...p, is_saved: !p.is_saved } : p))
    );
    try {
      await api.toggleFavoriteProperty(propertyId);
    } catch {
      // revert silently if network fails
    }
  };

  return (
    <div className="search-page-container">
      <div className="search-header">
        <h2>Find Your Exact Property Match</h2>
        <p>Filter by city, area, budget, size, and nearby radius. Exact matches rank first.</p>
      </div>

      <form className="search-filter-card" onSubmit={handleSearch}>
        <div className="filter-grid">
          <div className="filter-field">
            <label>City</label>
            <input
              type="text"
              name="city"
              value={filters.city}
              onChange={handleChange}
              placeholder="e.g. Kamra, Attock, Islamabad"
            />
          </div>

          <div className="filter-field">
            <label>Area / Sector / Town</label>
            <input
              type="text"
              name="area"
              value={filters.area}
              onChange={handleChange}
              placeholder="e.g. Air University, Akbar Town, F-10"
            />
          </div>

          <div className="filter-field">
            <label>Purpose</label>
            <select name="purpose" value={filters.purpose} onChange={handleChange}>
              <option value="">Any (Sale or Rent)</option>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </div>

          <div className="filter-field">
            <label>Property Type</label>
            <select name="property_type" value={filters.property_type} onChange={handleChange}>
              <option value="">All Types</option>
              <option value="plot">Plot</option>
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="shop">Shop</option>
              <option value="commercial">Commercial</option>
              <option value="farmhouse">Farmhouse</option>
            </select>
          </div>

          <div className="filter-field">
            <label>Min Budget (PKR)</label>
            <input
              type="number"
              name="min_price"
              value={filters.min_price}
              onChange={handleChange}
              placeholder="e.g. 2000000"
            />
          </div>

          <div className="filter-field">
            <label>Max Budget (PKR)</label>
            <input
              type="number"
              name="max_price"
              value={filters.max_price}
              onChange={handleChange}
              placeholder="e.g. 4000000"
            />
          </div>

          <div className="filter-field">
            <label>Target Size</label>
            <div className="size-input-pair">
              <input
                type="number"
                step="any"
                name="area_size"
                value={filters.area_size}
                onChange={handleChange}
                placeholder="e.g. 5"
              />
              <select name="area_unit" value={filters.area_unit} onChange={handleChange}>
                <option value="marla">Marla</option>
                <option value="kanal">Kanal</option>
                <option value="sqft">Sq. Ft</option>
                <option value="sqyd">Sq. Yd</option>
              </select>
            </div>
          </div>

          <div className="filter-field">
            <label>Nearby Radius</label>
            <select name="radiusKm" value={filters.radiusKm} onChange={handleChange}>
              <option value={10}>10 km</option>
              <option value={25}>25 km</option>
              <option value={50}>50 km</option>
              <option value={150}>150 km</option>
              <option value={500}>500 km</option>
            </select>
          </div>
        </div>

        <div className="filter-actions">
          <button type="submit" className="search-submit-btn" disabled={loading}>
            {loading ? 'Searching...' : 'Search Matching Properties'}
          </button>
        </div>
      </form>

      {error && <div className="dashboard-error">{error}</div>}

      {searched && (
        <div className="search-results-section">
          <h3>
            {results.length} {results.length === 1 ? 'Property' : 'Properties'} Found
          </h3>

          {results.length === 0 ? (
            <div className="feed-empty-state">
              <p>No properties matched those exact filters. Try widening your budget or radius.</p>
            </div>
          ) : (
            <div className="feed-stream" style={{ maxWidth: '720px' }}>
              {results.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}