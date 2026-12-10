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

  const metricCards = [
    {
      id: 'all',
      label: 'Total Listings',
      value: stats?.total ?? total,
      color: 'text-slate-900',
      badgeBg: 'bg-slate-100 text-slate-600',
      ring: 'border-blue-500 ring-2 ring-blue-500/20 from-white to-blue-50/60',
      isSelected: !purpose && !status,
      onClick: () => {
        onPurposeChange('');
        onStatusChange('');
      },
    },
    {
      id: 'active',
      label: 'Active',
      value: stats?.active ?? 0,
      color: 'text-emerald-600',
      badgeBg: 'bg-emerald-50 text-emerald-600',
      ring: 'border-emerald-500 ring-2 ring-emerald-500/20 from-white to-emerald-50/60',
      isSelected: status === 'active' && !purpose,
      onClick: () => {
        onPurposeChange('');
        onStatusChange('active');
      },
    },
    {
      id: 'sale',
      label: 'For Sale',
      value: stats?.forSale ?? 0,
      color: 'text-blue-600',
      badgeBg: 'bg-blue-50 text-blue-600',
      ring: 'border-blue-500 ring-2 ring-blue-500/20 from-white to-blue-50/60',
      isSelected: purpose === 'sale' && !status,
      onClick: () => {
        onStatusChange('');
        onPurposeChange('sale');
      },
    },
    {
      id: 'rent',
      label: 'For Rent',
      value: stats?.forRent ?? 0,
      color: 'text-amber-600',
      badgeBg: 'bg-amber-50 text-amber-600',
      ring: 'border-amber-500 ring-2 ring-amber-500/20 from-white to-amber-50/60',
      isSelected: purpose === 'rent' && !status,
      onClick: () => {
        onStatusChange('');
        onPurposeChange('rent');
      },
    },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Interactive Elevated Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {metricCards.map((card) => (
          <div
            key={card.id}
            onClick={card.onClick}
            className={`rounded-2xl p-5 border cursor-pointer select-none transition-all duration-200 ease-out
              hover:-translate-y-1 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
              ${
                card.isSelected
                  ? `-translate-y-1.5 shadow-xl bg-gradient-to-b ${card.ring}`
                  : 'bg-white border-slate-200/80 shadow-sm hover:border-slate-300'
              }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {card.label}
              </p>
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${card.badgeBg}`}>
                {card.isSelected ? 'Active' : 'Filter'}
              </span>
            </div>
            <p className={`text-2xl font-extrabold tracking-tight mt-2.5 ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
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
            placeholder="Search by title, city, area, owner name, or owner email..."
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

        <select
          value={purpose}
          onChange={(e) => onPurposeChange(e.target.value)}
          className="bg-slate-50/70 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition-all cursor-pointer"
        >
          <option value="">All Purposes</option>
          <option value="sale">For Sale</option>
          <option value="rent">For Rent</option>
        </select>

        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="bg-slate-50/70 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition-all cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="sold">Sold</option>
          <option value="rented">Rented</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-2xl text-sm shadow-xs">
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
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl px-5 py-3.5 text-sm shadow-sm">
            <p className="text-slate-500">
              Showing <span className="font-semibold text-slate-900">{startItem}</span>–
              <span className="font-semibold text-slate-900">{endItem}</span> of{' '}
              <span className="font-semibold text-slate-900">{total}</span> properties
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