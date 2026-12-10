export default function InquiryDetailModal({
  inquiry,
  onClose,
  onStatusChange,
  onRequestDelete,
}) {
  if (!inquiry) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Inquiry Details</h2>
            <p className="text-xs text-gray-500">
              ID: <span className="font-mono">{inquiry.id}</span> •{' '}
              {inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleString() : '—'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-lg font-bold px-2"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {/* Sender vs Receiver Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4">
              <h3 className="text-xs font-semibold uppercase text-blue-800 mb-2">
                Sender (Interested Buyer/Tenant)
              </h3>
              <p className="font-semibold text-gray-900">{inquiry.sender?.fullName || '—'}</p>
              <p className="text-xs text-gray-600 mt-0.5">{inquiry.sender?.email || '—'}</p>
              <p className="text-xs font-mono text-gray-700 mt-1">
                Phone: {inquiry.phone || '—'}
              </p>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <h3 className="text-xs font-semibold uppercase text-gray-600 mb-2">
                Receiver (Property Owner)
              </h3>
              <p className="font-semibold text-gray-900">{inquiry.receiver?.fullName || '—'}</p>
              <p className="text-xs text-gray-600 mt-0.5">{inquiry.receiver?.email || '—'}</p>
              <p className="text-xs font-mono text-gray-700 mt-1">
                Phone: {inquiry.receiver?.phone || '—'}
              </p>
            </div>
          </div>

          {/* Linked Property */}
          <div>
            <h3 className="text-xs font-semibold uppercase text-gray-500 mb-2">Target Property</h3>
            {inquiry.property ? (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-900">{inquiry.property.title}</p>
                  <p className="text-xs text-gray-500">{inquiry.property.location || '—'}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    PKR {Number(inquiry.property.price || 0).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">For {inquiry.property.purpose}</p>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-gray-500">
                The associated property listing is no longer available.
              </div>
            )}
          </div>

          {/* Full Message */}
          <div>
            <h3 className="text-xs font-semibold uppercase text-gray-500 mb-2">Message</h3>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-800 whitespace-pre-line">
              {inquiry.message || 'No message body provided.'}
            </div>
          </div>

          {/* Update Status */}
          <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl p-4">
            <span className="text-xs font-semibold uppercase text-gray-600">Lead Status</span>
            <select
              value={inquiry.status}
              onChange={(e) => onStatusChange(inquiry.id, e.target.value)}
              className="bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-800 capitalize focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="unread">Unread</option>
              <option value="read">Read</option>
              <option value="contacted">Contacted</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              onRequestDelete(inquiry);
            }}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
          >
            Delete Inquiry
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