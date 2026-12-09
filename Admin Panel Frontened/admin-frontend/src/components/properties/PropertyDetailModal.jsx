export default function PropertyDetailModal({ property, onClose, onRequestDelete }) {
  if (!property) return null;

  const images = property.property_images || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{property.title}</h2>
            <p className="text-xs text-gray-500">
              Property ID: <span className="font-mono">{property.id}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-lg font-bold px-2"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Images Gallery */}
          {images.length > 0 ? (
            <div>
              <h3 className="text-xs font-semibold uppercase text-gray-500 mb-2">
                Property Photos ({images.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((img) => (
                  <a
                    key={img.id}
                    href={img.image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="block group relative rounded-lg overflow-hidden border border-gray-200"
                  >
                    <img
                      src={img.image_url}
                      alt="Property"
                      className="w-full h-24 object-cover group-hover:scale-105 transition"
                    />
                    {img.is_cover && (
                      <span className="absolute top-1 left-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded">
                        Cover
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 text-xs">
              No photos uploaded for this property.
            </div>
          )}

          {/* Owner / Posted By Info */}
          <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4">
            <h3 className="text-xs font-semibold uppercase text-blue-800 mb-2">
              Posted By (Supabase User)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-gray-500">User Name</p>
                <p className="font-semibold text-gray-900">{property.owner?.fullName || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Account Email</p>
                <p className="font-semibold text-gray-900">{property.owner?.email || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Contact Phone</p>
                <p className="font-semibold text-gray-900">
                  {property.contact_phone || property.owner?.phone || '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Core Property Specs */}
          <div>
            <h3 className="text-xs font-semibold uppercase text-gray-500 mb-2">
              Property Specifications
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div>
                <p className="text-xs text-gray-500">Price</p>
                <p className="font-bold text-gray-900">
                  PKR {Number(property.price || 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Area Size</p>
                <p className="font-semibold text-gray-900 capitalize">
                  {property.area_size} {property.area_unit}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Purpose / Type</p>
                <p className="font-semibold text-gray-900 capitalize">
                  {property.purpose} • {property.property_type}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <p className="font-semibold text-gray-900 capitalize">{property.status}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Bedrooms</p>
                <p className="font-semibold text-gray-900">{property.bedrooms ?? 0}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Bathrooms</p>
                <p className="font-semibold text-gray-900">{property.bathrooms ?? 0}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Floors</p>
                <p className="font-semibold text-gray-900">{property.floors ?? 1}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Posted On</p>
                <p className="font-semibold text-gray-900">
                  {property.created_at ? new Date(property.created_at).toLocaleDateString() : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Location Details */}
          <div>
            <h3 className="text-xs font-semibold uppercase text-gray-500 mb-2">Location</h3>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-1">
              <p className="text-gray-900 font-medium">
                {[property.society, property.area, property.city].filter(Boolean).join(', ')}
              </p>
              {property.address && <p className="text-gray-600 text-xs">{property.address}</p>}
              {property.latitude != null && property.longitude != null && (
                <p className="text-xs text-gray-400 font-mono pt-1">
                  Coordinates: {property.latitude}, {property.longitude}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          {property.description && (
            <div>
              <h3 className="text-xs font-semibold uppercase text-gray-500 mb-1">Description</h3>
              <p className="text-gray-700 whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-200">
                {property.description}
              </p>
            </div>
          )}

          {/* Facilities */}
          {Array.isArray(property.facilities) && property.facilities.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase text-gray-500 mb-2">Facilities</h3>
              <div className="flex flex-wrap gap-2">
                {property.facilities.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              onRequestDelete(property);
            }}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
          >
            Delete Property
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border border-gray-300 bg-white rounded-lg text-gray-700 hover:bg-gray-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}