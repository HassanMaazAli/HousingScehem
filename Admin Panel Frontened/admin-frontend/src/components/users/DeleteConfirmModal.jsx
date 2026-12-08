import { useState } from 'react';

export default function DeleteConfirmModal({ user, onClose, onConfirm, onNotify }) {
  const [deleting, setDeleting] = useState(false);

  if (!user) return null;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onConfirm(user.id);
      onNotify?.(`Deleted ${user.email} from Supabase.`, 'success');
      onClose();
    } catch (err) {
      onNotify?.(err.message || 'Failed to delete user.', 'error');
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
        <h3 className="text-lg font-bold text-gray-900">Delete User?</h3>
        <p className="text-sm text-gray-600 mt-2">
          Are you sure you want to permanently remove{' '}
          <span className="font-semibold text-gray-900">{user.email}</span>? This will delete their
          Supabase Auth account and profile data.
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