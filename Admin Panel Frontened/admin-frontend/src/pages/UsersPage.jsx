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
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Search & Action Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <svg
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search all users by name, email, or phone..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-8 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition-all"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl px-4 py-2 text-sm font-semibold shadow-md shadow-blue-600/20 hover:from-blue-700 hover:to-indigo-700 active:scale-95 transition-all duration-150"
        >
          <span>+</span>
          <span>Add User</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-2xl text-sm shadow-xs">
          {error}
        </div>
      )}

      {loading ? (
        <Loader text="Fetching users from Supabase..." />
      ) : (
        <>
          <UserTable users={users} onRequestDelete={setUserToDelete} />

          {/* Server Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl px-5 py-3.5 text-sm shadow-sm">
            <p className="text-slate-500">
              Showing <span className="font-semibold text-slate-900">{startItem}</span>–
              <span className="font-semibold text-slate-900">{endItem}</span> of{' '}
              <span className="font-semibold text-slate-900">{total}</span> users
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={onPrevPage}
                disabled={page <= 1}
                className="px-3.5 py-1.5 border border-slate-200 rounded-xl text-slate-700 font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all disabled:opacity-40 disabled:pointer-events-none"
              >
                ← Previous
              </button>

              <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                Page {page} of {totalPages}
              </span>

              <button
                onClick={onNextPage}
                disabled={page >= totalPages}
                className="px-3.5 py-1.5 border border-slate-200 rounded-xl text-slate-700 font-medium hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all disabled:opacity-40 disabled:pointer-events-none"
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