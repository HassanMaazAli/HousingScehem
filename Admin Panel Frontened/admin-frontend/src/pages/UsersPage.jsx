import { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import UserTable from '../components/users/UserTable';
import AddUserModal from '../components/users/AddUserModal';
import DeleteConfirmModal from '../components/users/DeleteConfirmModal';
import Loader from '../components/common/Loader';

export default function UsersPage({
  users,
  page,
  perPage,
  total,
  totalPages,
  loading,
  error,
  onSearchChange,
  onNextPage,
  onPrevPage,
  onAddUser,
  onDeleteUser,
  onNotify,
}) {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  useEffect(() => {
    onSearchChange?.(debouncedSearch);
  }, [debouncedSearch, onSearchChange]);

  const startItem = total === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, total);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search all users by name, email, or phone..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 transition"
        >
          + Add User
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <Loader text="Fetching users from Supabase..." />
      ) : (
        <>
          <UserTable users={users} onRequestDelete={setUserToDelete} />

          {/* Server Pagination Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm">
            <p className="text-gray-600">
              Showing <span className="font-semibold text-gray-900">{startItem}</span>–
              <span className="font-semibold text-gray-900">{endItem}</span> of{' '}
              <span className="font-semibold text-gray-900">{total}</span> users
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={onPrevPage}
                disabled={page <= 1}
                className="px-3.5 py-1.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>

              <span className="px-2 text-gray-600 font-medium">
                Page {page} of {totalPages}
              </span>

              <button
                onClick={onNextPage}
                disabled={page >= totalPages}
                className="px-3.5 py-1.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next →
              </button>
            </div>
          </div>
        </>
      )}

      {isAddOpen && (
        <AddUserModal
          onClose={() => setIsAddOpen(false)}
          onSubmit={onAddUser}
          onNotify={onNotify}
        />
      )}

      {userToDelete && (
        <DeleteConfirmModal
          user={userToDelete}
          onClose={() => setUserToDelete(null)}
          onConfirm={onDeleteUser}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}