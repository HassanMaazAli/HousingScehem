import { useState } from 'react';
import { PAKISTAN_CITIES, detectBrowserLocation } from '../services/locationService';

export default function LocationBar({ location, onLocationChange }) {
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState('');

  const handleDetectGps = async () => {
    setDetecting(true);
    setError('');
    try {
      const gps = await detectBrowserLocation();
      onLocationChange({
        name: 'Current GPS Location',
        city: location?.city || 'Kamra',
        lat: gps.lat,
        lng: gps.lng,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setDetecting(false);
    }
  };

  const handleCitySelect = (e) => {
    const selected = PAKISTAN_CITIES.find((c) => c.city === e.target.value);
    if (selected) {
      onLocationChange({
        name: selected.city,
        city: selected.city,
        lat: selected.lat,
        lng: selected.lng,
      });
    }
  };

  return (
    <div className="location-banner">
      <div>
        <span className="location-label">BROWSING PROPERTIES AROUND</span>
        <h2 className="location-title">{location?.name || location?.city || 'Kamra'}</h2>
        {error && <small style={{ color: '#b91c1c', display: 'block' }}>{error}</small>}
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <select
          value={location?.city || 'Kamra'}
          onChange={handleCitySelect}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            fontSize: '13px',
            background: '#fff',
          }}
        >
          {PAKISTAN_CITIES.map((c) => (
            <option key={c.city} value={c.city}>
              {c.city}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="gps-detect-btn"
          onClick={handleDetectGps}
          disabled={detecting}
        >
          {detecting ? 'Locating...' : '◎ Use My GPS'}
        </button>
      </div>
    </div>
  );
}