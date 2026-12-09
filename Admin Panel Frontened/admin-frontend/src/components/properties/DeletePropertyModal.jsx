import { useState } from 'react';

export default function DeletePropertyModal({ property, onClose, onConfirm, onNotify }) {
  const [deleting, setDeleting] = useState(false);

  if (!property) return null;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onConfirm(property.id);
      onNotify?.(`Deleted "${property.title}" and its storage images.`, 'success');
      onClose();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete property.', 'error');
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h3 className="text-lg font-bold text-gray-900">Delete Property?</h3>
        <p className="text-sm text-gray-600 mt-2">
          Are you sure you want to permanently delete{' '}
          <span className="font-semibold text-gray-900">{property.title}</span> (posted by{' '}
          <span className="font-medium text-gray-800">{property.owner?.email}</span>)? This will
          also remove its uploaded photos from Supabase Storage.
        </p>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={deleting}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}