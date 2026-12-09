import { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import PropertyTable from '../components/properties/PropertyTable';
import PropertyDetailModal from '../components/properties/PropertyDetailModal';
import DeletePropertyModal from '../components/properties/DeletePropertyModal';
import Loader from '../components/common/Loader';

export default function PropertiesPage({
  properties,
  page,
  perPage,
  total,
  totalPages,
  stats,
  loading,
  error,
  purpose,
  status,
  onSearchChange,
  onPurposeChange,
  onStatusChange,
  onNextPage,
  onPrevPage,
  onDeleteProperty,
  onNotify,
}) {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [selectedProperty, setSelectedProperty] = useState(null);
  const [propertyToDelete, setPropertyToDelete] = useState(null);

  useEffect(() => {
    onSearchChange?.(debouncedSearch);
  }, [debouncedSearch, onSearchChange]);

  const startItem = total === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, total);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Quick Property Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">Total Listings</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats?.total ?? total}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">Active</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{stats?.active ?? 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">For Sale</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{stats?.forSale ?? 0}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">For Rent</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats?.forRent ?? 0}</p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            placeholder="Search by title, city, area, owner name, or owner email..."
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

        <select
          value={purpose}
          onChange={(e) => onPurposeChange(e.target.value)}
          className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Purposes</option>
          <option value="sale">For Sale</option>
          <option value="rent">For Rent</option>
        </select>

        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="sold">Sold</option>
          <option value="rented">Rented</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <Loader text="Fetching properties from Supabase..." />
      ) : (
        <>
          <PropertyTable
            properties={properties}
            onViewDetails={setSelectedProperty}
            onRequestDelete={setPropertyToDelete}
          />

          {/* Server Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm">
            <p className="text-gray-600">
              Showing <span className="font-semibold text-gray-900">{startItem}</span>–
              <span className="font-semibold text-gray-900">{endItem}</span> of{' '}
              <span className="font-semibold text-gray-900">{total}</span> properties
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

      {/* Full Property Details Modal */}
      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onRequestDelete={setPropertyToDelete}
        />
      )}

      {/* Delete Confirmation Modal */}
      {propertyToDelete && (
        <DeletePropertyModal
          property={propertyToDelete}
          onClose={() => setPropertyToDelete(null)}
          onConfirm={onDeleteProperty}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}