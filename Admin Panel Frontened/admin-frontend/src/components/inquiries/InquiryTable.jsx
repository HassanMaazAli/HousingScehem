export default function InquiryTable({
  inquiries,
  onViewDetails,
  onStatusChange,
  onRequestDelete,
}) {
  if (inquiries.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-500">
        No inquiries found matching your filters.
      </div>
    );
  }

  const statusStyles = (status) => {
    switch (status) {
      case 'unread':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'read':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'contacted':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'closed':
        return 'bg-gray-100 text-gray-600 border-gray-200';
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
              <th className="py-3.5 px-4">Sender (Lead)</th>
              <th className="py-3.5 px-4">Property & Owner</th>
              <th className="py-3.5 px-4">Message</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {inquiries.map((inq) => (
              <tr key={inq.id} className="hover:bg-gray-50 transition">
                {/* Sender */}
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-gray-900">{inq.sender?.fullName || '—'}</p>
                  <p className="text-xs text-gray-500">{inq.sender?.email || '—'}</p>
                  <p className="text-xs font-mono text-gray-600 mt-0.5">{inq.phone || '—'}</p>
                </td>

                {/* Target Property & Receiver/Owner */}
                <td className="py-3.5 px-4">
                  {inq.property ? (
                    <>
                      <p className="font-medium text-gray-900 line-clamp-1">
                        {inq.property.title}
                      </p>
                      <p className="text-xs text-gray-500">{inq.property.location || '—'}</p>
                    </>
                  ) : (
                    <p className="text-xs text-gray-400 italic">Property deleted</p>
                  )}
                  <p className="text-xs text-gray-400 mt-0.5">
                    Owner: {inq.receiver?.email || inq.receiver?.fullName || '—'}
                  </p>
                </td>

                {/* Message Preview */}
                <td className="py-3.5 px-4 max-w-xs">
                  <p className="text-gray-700 line-clamp-2 text-xs">{inq.message || '—'}</p>
                </td>

                {/* Inline Status Selector */}
                <td className="py-3.5 px-4">
                  <select
                    value={inq.status}
                    onChange={(e) => onStatusChange(inq.id, e.target.value)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border capitalize cursor-pointer focus:outline-none ${statusStyles(
                      inq.status
                    )}`}
                  >
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                </td>

                {/* Date */}
                <td className="py-3.5 px-4 text-xs text-gray-500 whitespace-nowrap">
                  {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString() : '—'}
                </td>

                {/* Actions */}
                <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => onViewDetails(inq)}
                    className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1.5 rounded-lg text-xs font-medium transition"
                  >
                    View
                  </button>
                  <button
                    onClick={() => onRequestDelete(inq)}
                    className="text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs font-medium transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}