import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { detectBrowserLocation } from '../services/locationService';

// Fix default Leaflet marker icon paths in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const LOCAL_PRESETS = [
  { label: 'Air University Kamra', city: 'Kamra', area: 'Air University', lat: 33.7485, lng: 72.4012 },
  { label: 'Kamra Cantt', city: 'Kamra', area: 'Kamra Cantt', lat: 33.758, lng: 72.405 },
  { label: 'Attock City', city: 'Attock', area: 'Attock City', lat: 33.7687, lng: 72.3607 },
  { label: 'Hazro', city: 'Hazro', area: 'Hazro City', lat: 33.9061, lng: 72.4922 },
  { label: 'Hassan Abdal', city: 'Hassan Abdal', area: 'Main City', lat: 33.8195, lng: 72.689 },
  { label: 'Islamabad', city: 'Islamabad', area: 'F-10', lat: 33.6844, lng: 73.0479 },
];

function MapRecenterAndClick({ lat, lng, onPick }) {
  const map = useMap();

  useEffect(() => {
    if (lat != null && lng != null) {
      map.setView([lat, lng], map.getZoom(), { animate: true });
    }
  }, [lat, lng, map]);

  useMapEvents({
    click(e) {
      onPick({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      });
    },
  });

  return null;
}

export default function LocationPickerMap({
  latitude = 33.7485,
  longitude = 72.4012,
  onSelectLocation,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const handlePlaceSearch = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    try {
      // Photon open geocoder biased toward Kamra/Attock, Pakistan
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(q + ' Pakistan')}&lat=${latitude}&lon=${longitude}&limit=5`
      );
      const data = await res.json();
      const mapped = (data.features || []).map((f) => {
        const [lng, lat] = f.geometry.coordinates;
        const p = f.properties || {};
        return {
          label: [p.name, p.district || p.locality, p.city || p.county]
            .filter(Boolean)
            .join(', '),
          city: p.city || p.county || p.name || '',
          area: p.district || p.locality || p.name || '',
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
        };
      });
      setResults(mapped);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleUseCurrentGps = async () => {
    setGpsLoading(true);
    try {
      const gps = await detectBrowserLocation();
      onSelectLocation({
        lat: Number(gps.lat.toFixed(6)),
        lng: Number(gps.lng.toFixed(6)),
      });
    } catch (err) {
      alert(err.message);
    } finally {
      setGpsLoading(false);
    }
  };

  return (
    <div
      style={{
        border: '1px solid #d8e0ea',
        borderRadius: '10px',
        padding: '12px',
        background: '#f8fafc',
      }}
    >
      {/* Search any place + Current GPS button */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handlePlaceSearch();
            }
          }}
          placeholder="Search place (e.g. Air University Kamra, Attock City, Akbar Town)..."
          style={{
            flex: 1,
            minWidth: '220px',
            padding: '9px 12px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            fontSize: '13px',
          }}
        />
        <button
          type="button"
          onClick={handlePlaceSearch}
          disabled={searching}
          style={{
            padding: '9px 14px',
            borderRadius: '8px',
            border: 'none',
            background: '#142b46',
            color: '#fff',
            fontSize: '12px',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          {searching ? 'Finding...' : 'Find on Map'}
        </button>
        <button
          type="button"
          onClick={handleUseCurrentGps}
          disabled={gpsLoading}
          className="gps-detect-btn"
        >
          {gpsLoading ? 'Locating...' : '◎ My Current GPS'}
        </button>
      </div>

      {/* Geocoded search dropdown results */}
      {results.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            marginBottom: '10px',
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '6px',
          }}
        >
          {results.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                onSelectLocation(item);
                setResults([]);
                setSearchQuery(item.label);
              }}
              style={{
                textAlign: 'left',
                padding: '7px 10px',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '12px',
                borderRadius: '6px',
              }}
            >
              📍 <strong>{item.label}</strong> ({item.lat}, {item.lng})
            </button>
          ))}
        </div>
      )}

      {/* Quick local preset pills */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
        {LOCAL_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onSelectLocation(preset)}
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              border: '1px solid #cbd5e1',
              background: '#fff',
              fontSize: '11px',
              cursor: 'pointer',
              color: '#142b46',
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Interactive Leaflet Map (Click anywhere or drag marker) */}
      <div style={{ height: '240px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
        <MapContainer
          center={[Number(latitude), Number(longitude)]}
          zoom={14}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker
            position={[Number(latitude), Number(longitude)]}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const pos = e.target.getLatLng();
                onSelectLocation({
                  lat: Number(pos.lat.toFixed(6)),
                  lng: Number(pos.lng.toFixed(6)),
                });
              },
            }}
          />
          <MapRecenterAndClick
            lat={Number(latitude)}
            lng={Number(longitude)}
            onPick={(coords) => onSelectLocation(coords)}
          />
        </MapContainer>
      </div>

      <small style={{ display: 'block', marginTop: '6px', color: '#64748b', fontSize: '11px' }}>
        Selected Pin: <strong>{Number(latitude).toFixed(5)}, {Number(longitude).toFixed(5)}</strong> — Click anywhere on the map or drag the blue marker to adjust.
      </small>
    </div>
  );
}