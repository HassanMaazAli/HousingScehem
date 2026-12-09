import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../../../lib/api';
import {
  detectBrowserLocation,
  reverseGeocodeLocation,
  searchLocations,
  saveLocation,
} from '../services/locationService';

export default function Profile() {
  const { user, mode } = useOutletContext();

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    address: '',
    city: '',
    area: '',
    latitude: null,
    longitude: null,
  });

  const [createdAt, setCreatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    api.getProfile()
      .then((data) => {
        if (!active || !data?.profile) return;
        const p = data.profile;
        setForm({
          full_name: p.full_name || user?.full_name || '',
          phone: p.phone || '',
          address: p.address || '',
          city: p.city || '',
          area: p.area || '',
          latitude: p.latitude ?? null,
          longitude: p.longitude ?? null,
        });
        setCreatedAt(p.created_at);
      })
      .catch(() => {
        if (active) {
          setForm((prev) => ({
            ...prev,
            full_name: user?.full_name || '',
          }));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSuccess('');
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDetectGps = async () => {
    setDetecting(true);
    setError('');
    setSuccess('');
    try {
      const gps = await detectBrowserLocation();
      const placeName = await reverseGeocodeLocation(gps.lat, gps.lng);
      const parts = placeName ? placeName.split(',').map((s) => s.trim()) : [];

      setForm((prev) => ({
        ...prev,
        area: parts.length > 1 ? parts[0] : prev.area,
        city: parts.length > 1 ? parts[1] : parts[0] || prev.city,
        latitude: gps.lat,
        longitude: gps.lng,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setDetecting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      let payload = { ...form };

      // Resolve coordinates dynamically if city/area was typed manually
      const query = [form.area, form.city].filter(Boolean).join(', ');
      if (query) {
        const matches = await searchLocations(query);
        if (matches.length > 0) {
          payload.latitude = matches[0].lat;
          payload.longitude = matches[0].lng;
        }
      }

      const res = await api.updateProfile(payload);
      const updated = res.profile;
      setForm((prev) => ({
        ...prev,
        latitude: updated?.latitude ?? payload.latitude,
        longitude: updated?.longitude ?? payload.longitude,
      }));

      // Sync default location with Buyer feed storage
      if (updated?.city || updated?.area) {
        saveLocation({
          name: updated.area ? `${updated.area}, ${updated.city}` : updated.city,
          city: updated.city || updated.area,
          lat: updated.latitude,
          lng: updated.longitude,
        });
      }

      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Could not save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="feed-empty-state">Loading your profile...</div>;
  }

  return (
    <div className="search-page-container">
      <div className="search-header">
        <h2>My Profile</h2>
        <p>Manage your contact details and default location for property recommendations.</p>
      </div>

      {/* Account Summary Header Card */}
      <div
        className="feed-post-card"
        style={{
          padding: '20px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: '#142b46',
              color: '#e1b65e',
              display: 'grid',
              placeItems: 'center',
              fontSize: '22px',
              fontWeight: 'bold',
            }}
          >
            {(form.full_name || user?.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 style={{ margin: '0 0 4px', color: '#142b46', fontSize: '18px' }}>
              {form.full_name || 'User'}
            </h3>
            <small style={{ color: '#64748b', display: 'block' }}>{user?.email}</small>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <small style={{ display: 'block', color: '#8792a2', fontSize: '11px' }}>ACTIVE MODE</small>
            <strong style={{ color: '#142b46', fontSize: '13px', textTransform: 'capitalize' }}>
              {mode} Account
            </strong>
          </div>
          {createdAt && (
            <div>
              <small style={{ display: 'block', color: '#8792a2', fontSize: '11px' }}>MEMBER SINCE</small>
              <strong style={{ color: '#142b46', fontSize: '13px' }}>
                {new Date(createdAt).toLocaleDateString()}
              </strong>
            </div>
          )}
        </div>
      </div>

      {error && <div className="dashboard-error">{error}</div>}
      {success && (
        <div
          style={{
            padding: '12px 16px',
            marginBottom: '16px',
            background: '#e6f4ea',
            color: '#1e7e34',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 'bold',
          }}
        >
          {success}
        </div>
      )}

      {/* Editable Profile Form */}
      <form className="search-filter-card" onSubmit={handleSubmit}>
        <div className="filter-grid">
          <div className="filter-field" style={{ gridColumn: 'span 2' }}>
            <label>Full Name *</label>
            <input
              type="text"
              name="full_name"
              required
              value={form.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
            />
          </div>

          <div className="filter-field" style={{ gridColumn: 'span 2' }}>
            <label>Phone Number (Shown on your listings & inquiries)</label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="e.g. 0300-1234567"
            />
          </div>

          <div className="filter-field" style={{ gridColumn: '1 / -1' }}>
            <label>Street / Home Address</label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="House #, Street, Sector / Town"
            />
          </div>

          <div className="filter-field">
            <label>Default City</label>
            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="e.g. Kamra, Attock, Islamabad"
            />
          </div>

          <div className="filter-field">
            <label>Default Area / Sector</label>
            <input
              type="text"
              name="area"
              value={form.area}
              onChange={handleChange}
              placeholder="e.g. Air University, Akbar Town"
            />
          </div>

          <div className="filter-field" style={{ gridColumn: 'span 2' }}>
            <label>Saved Feed Coordinates</label>
            <button
              type="button"
              className="gps-detect-btn"
              onClick={handleDetectGps}
              disabled={detecting}
            >
              {detecting
                ? 'Detecting GPS...'
                : form.latitude != null && form.longitude != null
                ? `◎ Update GPS Coordinates (${Number(form.latitude).toFixed(3)}, ${Number(form.longitude).toFixed(3)})`
                : '◎ Detect My GPS Location'}
            </button>
          </div>
        </div>

        <div className="filter-actions">
          <button type="submit" className="search-submit-btn" disabled={saving}>
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}