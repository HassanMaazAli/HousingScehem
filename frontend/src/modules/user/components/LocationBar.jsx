import { useState } from 'react';
import {
  detectBrowserLocation,
  reverseGeocodeLocation,
} from '../services/locationService';

export default function LocationBar({ location, onLocationChange, onOpenMap }) {
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState('');

  const handleDetectGps = async () => {
    setDetecting(true);
    setError('');
    try {
      const gps = await detectBrowserLocation();
      const detectedPlace = await reverseGeocodeLocation(gps.lat, gps.lng);
      onLocationChange({
        name: detectedPlace || 'Current GPS Location',
        city: detectedPlace || '',
        lat: gps.lat,
        lng: gps.lng,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setDetecting(false);
    }
  };

  return (
    <div className="location-banner">
      <div>
        <span className="location-label">BROWSING PROPERTIES AROUND</span>
        <h2 className="location-title">{location?.name || 'Select Location on Map'}</h2>
        {error && <small style={{ color: '#fca5a5', display: 'block' }}>{error}</small>}
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        {onOpenMap && (
          <button
            type="button"
            onClick={onOpenMap}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '13px',
              fontWeight: '600',
              background: '#fff',
              color: '#0f172a',
              cursor: 'pointer',
            }}
          >
            📍 Pick on Map
          </button>
        )}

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