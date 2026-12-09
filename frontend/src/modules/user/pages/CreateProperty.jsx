import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { api } from '../../../lib/api';
import LocationPickerMap from '../components/LocationPickerMap';

const FACILITY_OPTIONS = [
  'Electricity',
  'Sui Gas',
  'Water Supply',
  'Sewerage',
  'Corner Plot',
  'Park Facing',
  'Main Boulevard',
  'Car Parking',
  'Boundary Wall',
  'Security / Gated',
];

export default function CreateProperty() {
  const navigate = useNavigate();
  const { user } = useOutletContext() || {};

  const defaultOwnerName =
    user?.full_name ||
    user?.fullName ||
    user?.name ||
    (user?.email ? user.email.split('@')[0] : '');

  const [form, setForm] = useState({
    title: '',
    description: '',
    purpose: 'sale',
    property_type: 'house',
    price: '',
    area_size: '',
    area_unit: 'marla',
    city: 'Kamra',
    area: '',
    society: '',
    address: '',
    latitude: 33.7485,
    longitude: 72.4012,
    bedrooms: 3,
    bathrooms: 3,
    floors: 1,
    facilities: ['Electricity', 'Water Supply'],
    contact_name: defaultOwnerName,
    contact_phone: '',
  });

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchProfile =
      typeof api.getProfile === 'function'
        ? api.getProfile()
        : typeof api.me === 'function'
        ? api.me()
        : Promise.resolve(null);

    fetchProfile
      .then((data) => {
        if (!active || !data) return;
        const p = data.profile || data.user || data;
        setForm((prev) => ({
          ...prev,
          contact_name: prev.contact_name || p.full_name || p.fullName || p.name || defaultOwnerName,
          contact_phone: prev.contact_phone || p.phone || '',
          city: p.city || prev.city,
          area: p.area || prev.area,
          latitude: p.latitude ?? prev.latitude,
          longitude: p.longitude ?? prev.longitude,
        }));
      })
      .catch(() => {
        if (active && defaultOwnerName) {
          setForm((prev) => ({
            ...prev,
            contact_name: prev.contact_name || defaultOwnerName,
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [defaultOwnerName]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleFacility = (item) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(item)
        ? prev.facilities.filter((f) => f !== item)
        : [...prev.facilities, item],
    }));
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []).slice(0, 8);
    setFiles(selected);
    setPreviews(selected.map((file) => URL.createObjectURL(file)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      let uploadedImages = [];
      if (files.length > 0) {
        const formData = new FormData();
        files.forEach((file) => formData.append('images', file));
        const uploadRes = await api.uploadPropertyImages(formData);
        uploadedImages = uploadRes.images || [];
      }

      await api.createProperty({
        ...form,
        contact_name: (form.contact_name || defaultOwnerName).trim(),
        price: Number(form.price),
        area_size: Number(form.area_size),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        bedrooms: Number(form.bedrooms) || 0,
        bathrooms: Number(form.bathrooms) || 0,
        floors: Number(form.floors) || 1,
        images: uploadedImages,
      });

      navigate('/dashboard/seller/listings');
    } catch (err) {
      setError(err.message || 'Could not publish property listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="search-page-container">
      <div className="search-header">
        <h2>Post a New Property</h2>
        <p>Publish your house, plot, or commercial property with photos and an exact map pin.</p>
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      <form className="search-filter-card" onSubmit={handleSubmit}>
        <div className="filter-grid">
          <div className="filter-field" style={{ gridColumn: '1 / -1' }}>
            <label>Listing Title *</label>
            <input
              type="text"
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. 5 Marla Brand New Double Story House in Akbar Town"
            />
          </div>

          <div className="filter-field">
            <label>Purpose *</label>
            <select name="purpose" value={form.purpose} onChange={handleChange}>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </div>

          <div className="filter-field">
            <label>Property Type *</label>
            <select name="property_type" value={form.property_type} onChange={handleChange}>
              <option value="house">House</option>
              <option value="plot">Plot</option>
              <option value="apartment">Apartment</option>
              <option value="shop">Shop</option>
              <option value="commercial">Commercial</option>
              <option value="farmhouse">Farmhouse</option>
            </select>
          </div>

          <div className="filter-field">
            <label>Price (PKR) *</label>
            <input
              type="number"
              name="price"
              required
              min="1"
              value={form.price}
              onChange={handleChange}
              placeholder="e.g. 8500000"
            />
          </div>

          <div className="filter-field">
            <label>Area Size *</label>
            <div className="size-input-pair">
              <input
                type="number"
                step="any"
                name="area_size"
                required
                value={form.area_size}
                onChange={handleChange}
                placeholder="e.g. 5"
              />
              <select name="area_unit" value={form.area_unit} onChange={handleChange}>
                <option value="marla">Marla</option>
                <option value="kanal">Kanal</option>
                <option value="sqft">Sq. Ft</option>
                <option value="sqyd">Sq. Yd</option>
              </select>
            </div>
          </div>

          <div className="filter-field">
            <label>City *</label>
            <input
              type="text"
              name="city"
              required
              value={form.city}
              onChange={handleChange}
              placeholder="e.g. Kamra, Attock"
            />
          </div>

          <div className="filter-field">
            <label>Area / Sector *</label>
            <input
              type="text"
              name="area"
              required
              value={form.area}
              onChange={handleChange}
              placeholder="e.g. Akbar Town, Phase 2"
            />
          </div>

          <div className="filter-field">
            <label>Society / Phase (Optional)</label>
            <input
              type="text"
              name="society"
              value={form.society}
              onChange={handleChange}
              placeholder="e.g. Air University Housing"
            />
          </div>

          <div className="filter-field">
            <label>Street / Block Address</label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="e.g. Street 4, Block B"
            />
          </div>

          {/* Interactive Map Picker */}
          <div className="filter-field" style={{ gridColumn: '1 / -1' }}>
            <label>Pin Exact Property Location on Map</label>
            <LocationPickerMap
              latitude={form.latitude}
              longitude={form.longitude}
              onSelectLocation={(picked) =>
                setForm((prev) => ({
                  ...prev,
                  latitude: picked.lat,
                  longitude: picked.lng,
                  city: picked.city || prev.city,
                  area: picked.area || prev.area,
                }))
              }
            />
          </div>

          {form.property_type !== 'plot' && (
            <>
              <div className="filter-field">
                <label>Bedrooms</label>
                <input
                  type="number"
                  min="0"
                  name="bedrooms"
                  value={form.bedrooms}
                  onChange={handleChange}
                />
              </div>

              <div className="filter-field">
                <label>Bathrooms</label>
                <input
                  type="number"
                  min="0"
                  name="bathrooms"
                  value={form.bathrooms}
                  onChange={handleChange}
                />
              </div>

              <div className="filter-field">
                <label>Floors</label>
                <input
                  type="number"
                  min="1"
                  name="floors"
                  value={form.floors}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          <div className="filter-field">
            <label>Contact Name</label>
            <input
              type="text"
              name="contact_name"
              value={form.contact_name}
              onChange={handleChange}
              placeholder="Owner or Dealer Name"
            />
          </div>

          <div className="filter-field">
            <label>Contact Phone / WhatsApp *</label>
            <input
              type="tel"
              name="contact_phone"
              required
              value={form.contact_phone}
              onChange={handleChange}
              placeholder="e.g. 0300-1234567"
            />
          </div>

          <div className="filter-field" style={{ gridColumn: '1 / -1' }}>
            <label>Facilities & Features</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
              {FACILITY_OPTIONS.map((item) => {
                const active = form.facilities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleFacility(item)}
                    className={`facility-chip ${active ? 'active' : ''}`}
                  >
                    {active ? '✓ ' : '+ '}
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-field" style={{ gridColumn: '1 / -1' }}>
            <label>Description</label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe nearby landmarks, construction quality, road width, or payment terms..."
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontFamily: 'inherit',
                fontSize: '13px',
              }}
            />
          </div>

          <div className="filter-field" style={{ gridColumn: '1 / -1' }}>
            <label>Property Photos (Select up to 8 images from your device)</label>
            <input type="file" accept="image/*" multiple onChange={handleFileChange} />
            {previews.length > 0 && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
                {previews.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`Preview ${idx + 1}`}
                    style={{
                      width: '84px',
                      height: '68px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      border: idx === 0 ? '2px solid #e1b65e' : '1px solid #cbd5e1',
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="filter-actions">
          <button type="submit" className="search-submit-btn" disabled={submitting}>
            {submitting ? 'Publishing Post...' : 'Publish Property Post'}
          </button>
        </div>
      </form>
    </div>
  );
}