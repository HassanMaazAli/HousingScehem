export default function PropertyTable({ properties, onViewDetails, onRequestDelete }) {
  if (properties.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-500">
        No properties found matching your filters.
      </div>
    );
  }

  const statusBadge = (status) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'sold':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'rented':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase text-gray-500">
              <th className="py-3.5 px-4">Property</th>
              <th className="py-3.5 px-4">Owner (User)</th>
              <th className="py-3.5 px-4">Price & Size</th>
              <th className="py-3.5 px-4">Purpose / Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {properties.map((prop) => {
              const coverImg =
                prop.property_images?.find((img) => img.is_cover)?.image_url ||
                prop.property_images?.[0]?.image_url;

              return (
                <tr key={prop.id} className="hover:bg-gray-50 transition">
                  {/* Property Title + Location + Thumbnail */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      {coverImg ? (
                        <img
                          src={coverImg}
                          alt={prop.title}
                          className="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-xs text-gray-400 shrink-0">
                          No Img
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-gray-900 line-clamp-1">{prop.title}</p>
                        <p className="text-xs text-gray-500">
                          {[prop.society, prop.area, prop.city].filter(Boolean).join(', ')}
                        </p>
                        <p className="text-xs text-gray-400 capitalize mt-0.5">
                          {prop.property_type}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Owner Name & Email */}
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-gray-900">{prop.owner?.fullName || '—'}</p>
                    <p className="text-xs text-gray-500">{prop.owner?.email || '—'}</p>
                    {prop.owner?.phone && (
                      <p className="text-xs text-gray-400 mt-0.5">{prop.owner.phone}</p>
                    )}
                  </td>

                  {/* Price & Area Size */}
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-gray-900">
                      PKR {Number(prop.price || 0).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {prop.area_size} {prop.area_unit}
                    </p>
                  </td>

                  {/* Purpose & Status */}
                  <td className="py-3.5 px-4 space-x-1.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 capitalize">
                      For {prop.purpose}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${statusBadge(
                        prop.status
                      )}`}
                    >
                      {prop.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => onViewDetails(prop)}
                      className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1.5 rounded-lg text-xs font-medium transition"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => onRequestDelete(prop)}
                      className="text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs font-medium transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}