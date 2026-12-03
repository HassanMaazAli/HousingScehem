import { useState } from 'react';
import { PAKISTAN_CITIES, detectBrowserLocation } from '../services/locationService';

export default function LocationSelector({
  location,
  onLocationChange,
  radiusKm,
  onRadiusChange,
}) {
  const [detecting, setDetecting] = useState(false);
  const [geoError, setGeoError] = useState('');

  const handleDetect = async () => {
    setDetecting(true);
    setGeoError('');
    try {
      const gpsLoc = await detectBrowserLocation();
      onLocationChange(gpsLoc);
    } catch (err) {
      setGeoError(err.message);
    } finally {
      setDetecting(false);
    }
  };

  const handleSelectCity = (e) => {
    setGeoError('');
    const selected = PAKISTAN_CITIES.find((c) => c.name === e.target.value);
    if (selected) onLocationChange(selected);
  };

  return (
    <div className="location-bar">
      <div className="location-controls">
        <div className="location-select-group">
          <label htmlFor="feed-city">Location</label>
          <select
            id="feed-city"
            value={location?.isGps ? '' : location?.name || ''}
            onChange={handleSelectCity}
          >
            {location?.isGps && (
              <option value="">📍 Current GPS Location</option>
            )}
            {PAKISTAN_CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="gps-detect-btn"
          onClick={handleDetect}
          disabled={detecting}
        >
          {detecting ? 'Detecting...' : '◎ Use My Location'}
        </button>

        <div className="location-select-group">
          <label htmlFor="feed-radius">Radius</label>
          <select
            id="feed-radius"
            value={radiusKm}
            onChange={(e) => onRadiusChange(Number(e.target.value))}
          >
            <option value={25}>Within 25 km</option>
            <option value={50}>Within 50 km</option>
            <option value={150}>Within 150 km</option>
            <option value={500}>Within 500 km (Default)</option>
          </select>
        </div>
      </div>

      {geoError && <p className="location-error">{geoError}</p>}
    </div>
  );
}