import { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import InquiryTable from '../components/inquiries/InquiryTable';
import InquiryDetailModal from '../components/inquiries/InquiryDetailModal';
import DeleteInquiryModal from '../components/inquiries/DeleteInquiryModal';
import Loader from '../components/common/Loader';

export default function InquiriesPage({
  inquiries,
  page,
  perPage,
  total,
  totalPages,
  stats,
  loading,
  error,
  status,
  onSearchChange,
  onStatusFilterChange,
  onNextPage,
  onPrevPage,
  onUpdateStatus,
  onDeleteInquiry,
  onNotify,
}) {
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [inquiryToDelete, setInquiryToDelete] = useState(null);

  useEffect(() => {
    onSearchChange?.(debouncedSearch);
  }, [debouncedSearch, onSearchChange]);

  const handleStatusUpdate = async (inquiryId, newStatus) => {
    try {
      await onUpdateStatus(inquiryId, newStatus);
      if (selectedInquiry?.id === inquiryId) {
        setSelectedInquiry((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
      onNotify?.(`Inquiry marked as "${newStatus}".`, 'success');
    } catch (err) {
      onNotify?.(err.message || 'Failed to update status.', 'error');
    }
  };

  const startItem = total === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, total);

  const metricCards = [
    {
      id: '',
      label: 'Total Inquiries',
      value: stats?.total ?? total,
      color: 'text-blue-600',
      badgeBg: 'bg-blue-50 text-blue-600',
      ring: 'border-blue-500 ring-2 ring-blue-500/20 from-white to-blue-50/60',
    },
    {
      id: 'unread',
      label: 'Unread',
      value: stats?.unread ?? 0,
      color: 'text-amber-600',
      badgeBg: 'bg-amber-50 text-amber-600',
      ring: 'border-amber-500 ring-2 ring-amber-500/20 from-white to-amber-50/60',
    },
    {
      id: 'contacted',
      label: 'Contacted',
      value: stats?.contacted ?? 0,
      color: 'text-emerald-600',
      badgeBg: 'bg-emerald-50 text-emerald-600',
      ring: 'border-emerald-500 ring-2 ring-emerald-500/20 from-white to-emerald-50/60',
    },
    {
      id: 'closed',
      label: 'Closed',
      value: stats?.closed ?? 0,
      color: 'text-slate-600',
      badgeBg: 'bg-slate-100 text-slate-600',
      ring: 'border-slate-500 ring-2 ring-slate-500/20 from-white to-slate-100/70',
    },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Interactive Elevated Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {metricCards.map((card) => {
          const isSelected = status === card.id;
          return (
            <div
              key={card.label}
              onClick={() => onStatusFilterChange(card.id)}
              className={`rounded-2xl p-5 border cursor-pointer select-none transition-all duration-200 ease-out
                hover:-translate-y-1 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                ${
                  isSelected
                    ? `-translate-y-1.5 shadow-xl bg-gradient-to-b ${card.ring}`
                    : 'bg-white border-slate-200/80 shadow-sm hover:border-slate-300'
                }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${card.badgeBg}`}>
                  {isSelected ? 'Active' : 'Filter'}
                </span>
              </div>
              <p className={`text-2xl font-extrabold tracking-tight mt-2.5 ${card.color}`}>
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Search & Status Filter Toolbar */}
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
            placeholder="Search by sender, owner, phone, property, or message..."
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
          value={status}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className="bg-slate-50/70 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition-all cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-2xl text-sm shadow-xs">
          {error}
        </div>
      )}

      {loading ? (
        <Loader text="Fetching inquiries from Supabase..." />
      ) : (
        <>
          <InquiryTable
            inquiries={inquiries}
            onViewDetails={setSelectedInquiry}
            onStatusChange={handleStatusUpdate}
            onRequestDelete={setInquiryToDelete}
          />

          {/* Server Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl px-5 py-3.5 text-sm shadow-sm">
            <p className="text-slate-500">
              Showing <span className="font-semibold text-slate-900">{startItem}</span>–
              <span className="font-semibold text-slate-900">{endItem}</span> of{' '}
              <span className="font-semibold text-slate-900">{total}</span> inquiries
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

      {/* Detail Modal */}
      {selectedInquiry && (
        <InquiryDetailModal
          inquiry={selectedInquiry}
          onClose={() => setSelectedInquiry(null)}
          onStatusChange={handleStatusUpdate}
          onRequestDelete={setInquiryToDelete}
        />
      )}

      {/* Delete Confirmation Modal */}
      {inquiryToDelete && (
        <DeleteInquiryModal
          inquiry={inquiryToDelete}
          onClose={() => setInquiryToDelete(null)}
          onConfirm={onDeleteInquiry}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}