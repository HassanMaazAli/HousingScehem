import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { api } from '../../../lib/api';
import { PAKISTAN_CITIES, detectBrowserLocation } from '../services/locationService';

export default function CreateProperty() {
  const { user, setMode } = useOutletContext();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    purpose: 'sale',
    property_type: 'plot',
    price: '',
    area_size: '',
    area_unit: 'marla',
    city: 'Kamra',
    area: '',
    society: '',
    address: '',
    latitude: 33.7467,
    longitude: 72.4008,
    bedrooms: 0,
    bathrooms: 0,
    floors: 1,
    facilitiesText: '',
    contact_name: user?.full_name || '',
    contact_phone: '',
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'city') {
        const match = PAKISTAN_CITIES.find(
          (c) => c.city.toLowerCase() === value.trim().toLowerCase()
        );
        if (match) {
          next.latitude = match.lat;
          next.longitude = match.lng;
        }
      }
      return next;
    });
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const combined = [...selectedFiles, ...files].slice(0, 8);
    setSelectedFiles(combined);

    const nextPreviews = combined.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    setPreviews(nextPreviews);
  };

  const handleRemoveFile = (index) => {
    URL.revokeObjectURL(previews[index]?.url);
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePinGps = async () => {
    try {
      const gps = await detectBrowserLocation();
      setForm((prev) => ({
        ...prev,
        latitude: gps.lat,
        longitude: gps.lng,
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      // 1. Upload selected device photos to Supabase Storage first
      let uploadedImages = [];
      if (selectedFiles.length > 0) {
        const uploadRes = await api.uploadPropertyImages(selectedFiles);
        uploadedImages = uploadRes.images || [];
      }

      const facilities = form.facilitiesText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      // 2. Create the property post with the uploaded photo URLs
      await api.createProperty({
        title: form.title,
        description: form.description,
        purpose: form.purpose,
        property_type: form.property_type,
        price: Number(form.price),
        area_size: Number(form.area_size),
        area_unit: form.area_unit,
        city: form.city,
        area: form.area,
        society: form.society,
        address: form.address,
        latitude: form.latitude,
        longitude: form.longitude,
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        floors: Number(form.floors),
        facilities,
        contact_name: form.contact_name,
        contact_phone: form.contact_phone,
        images: uploadedImages,
      });

      localStorage.setItem('user_market_mode', 'buyer');
      setMode('buyer');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Could not publish property post.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="search-page-container">
      <div className="search-header">
        <h2>Post a Property for Sale or Rent</h2>
        <p>Upload photos from your phone or computer. Your listing will appear in nearby buyers' feeds.</p>
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      <form className="search-filter-card" onSubmit={handleSubmit}>
        <div className="filter-grid">
          <div className="filter-field" style={{ gridColumn: 'span 2' }}>
            <label>Post Title *</label>
            <input
              type="text"
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. 5 Marla Residential Plot in Akbar Town, Kamra"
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
              <option value="plot">Plot</option>
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="shop">Shop</option>
              <option value="commercial">Commercial</option>
              <option value="farmhouse">Farmhouse</option>
            </select>
          </div>

          <div className="filter-field">
            <label>{form.purpose === 'rent' ? 'Monthly Rent (PKR) *' : 'Total Price (PKR) *'}</label>
            <input
              type="number"
              name="price"
              required
              min="1"
              value={form.price}
              onChange={handleChange}
              placeholder="e.g. 3500000"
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
                min="0.1"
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
              placeholder="e.g. Kamra"
            />
          </div>

          <div className="filter-field">
            <label>Area / Locality *</label>
            <input
              type="text"
              name="area"
              required
              value={form.area}
              onChange={handleChange}
              placeholder="e.g. Akbar Town"
            />
          </div>

          <div className="filter-field">
            <label>Housing Society (Optional)</label>
            <input
              type="text"
              name="society"
              value={form.society}
              onChange={handleChange}
              placeholder="e.g. Phase 2"
            />
          </div>

          <div className="filter-field">
            <label>Exact GPS Coordinates</label>
            <button type="button" className="gps-detect-btn" onClick={handlePinGps}>
              ◎ Pin Current GPS ({Number(form.latitude).toFixed(3)}, {Number(form.longitude).toFixed(3)})
            </button>
          </div>

          {form.property_type !== 'plot' && (
            <>
              <div className="filter-field">
                <label>Bedrooms</label>
                <input type="number" name="bedrooms" min="0" value={form.bedrooms} onChange={handleChange} />
              </div>
              <div className="filter-field">
                <label>Bathrooms</label>
                <input type="number" name="bathrooms" min="0" value={form.bathrooms} onChange={handleChange} />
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
            />
          </div>

          <div className="filter-field">
            <label>Contact Phone *</label>
            <input
              type="tel"
              name="contact_phone"
              required
              value={form.contact_phone}
              onChange={handleChange}
              placeholder="e.g. 0300-1234567"
            />
          </div>

          {/* Photo Picker from Computer / Phone Gallery */}
          <div className="filter-field" style={{ gridColumn: '1 / -1' }}>
            <label>Property Photos (Select up to 8 images from your device)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              style={{
                padding: '12px',
                border: '2px dashed #cbd5e1',
                borderRadius: '10px',
                background: '#f8fafc',
                cursor: 'pointer',
              }}
            />

            {previews.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
                  gap: '10px',
                  marginTop: '12px',
                }}
              >
                {previews.map((item, idx) => (
                  <div
                    key={item.url}
                    style={{
                      position: 'relative',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: idx === 0 ? '2px solid #d9a441' : '1px solid #e2e8f0',
                    }}
                  >
                    <img
                      src={item.url}
                      alt={item.name}
                      style={{ width: '100%', height: '90px', objectFit: 'cover', display: 'block' }}
                    />
                    {idx === 0 && (
                      <span
                        style={{
                          position: 'absolute',
                          bottom: '4px',
                          left: '4px',
                          background: '#142b46',
                          color: '#fff',
                          fontSize: '10px',
                          padding: '2px 6px',
                          borderRadius: '4px',
                        }}
                      >
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        border: 'none',
                        background: 'rgba(15, 23, 42, 0.75)',
                        color: '#fff',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="filter-field" style={{ gridColumn: '1 / -1' }}>
            <label>Description</label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe street width, corner status, utilities (electricity, gas, water), and nearby landmarks..."
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid #d8e0ea', background: '#f8fafc' }}
            />
          </div>

          <div className="filter-field" style={{ gridColumn: '1 / -1' }}>
            <label>Facilities (Comma-separated)</label>
            <input
              type="text"
              name="facilitiesText"
              value={form.facilitiesText}
              onChange={handleChange}
              placeholder="Electricity, Gas, Water Supply, Corner Plot, Main Boulevard"
            />
          </div>
        </div>

        <div className="filter-actions">
          <button type="submit" className="search-submit-btn" disabled={submitting}>
            {submitting ? 'Uploading Photos & Publishing...' : 'Publish Property Post'}
          </button>
        </div>
      </form>
    </div>
  );
}