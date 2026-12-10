import { useState, useEffect, useCallback } from 'react';
import { inquiriesApi } from '../api/inquiries.api';
import { createQueryCache } from '../utils/cache';

const PER_PAGE = 10;
const inquiriesCache = createQueryCache(2 * 60 * 1000); // Cache pages for 2 minutes

export function useInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, unread: 0, contacted: 0, closed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const applyResponseData = (data, fallbackPage) => {
    setInquiries(data.inquiries || []);
    setPage(data.page || fallbackPage);
    setTotal(data.total ?? 0);
    setTotalPages(data.totalPages || 1);
    setStats(data.stats || { total: data.total ?? 0, unread: 0, contacted: 0, closed: 0 });
  };

  const fetchInquiries = useCallback(
    async (targetPage = 1, { targetSearch = '', targetStatus = '', force = false } = {}) => {
      const cacheKey = `${targetPage}:${targetSearch.trim().toLowerCase()}:${targetStatus}`;

      if (!force) {
        const cached = inquiriesCache.get(cacheKey);
        if (cached) {
          setError('');
          applyResponseData(cached, targetPage);
          setLoading(false);
          return;
        }
      }

      setLoading(true);
      setError('');
      try {
        const data = await inquiriesApi.getAll({
          page: targetPage,
          perPage: PER_PAGE,
          search: targetSearch,
          status: targetStatus,
        });
        inquiriesCache.set(cacheKey, data);
        applyResponseData(data, targetPage);
      } catch (err) {
        setError(err.message || 'Failed to load inquiries.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchInquiries(1, {
      targetSearch: search,
      targetStatus: status,
    });
  }, [fetchInquiries, search, status]);

  const updateInquiryStatus = async (inquiryId, newStatus) => {
    const data = await inquiriesApi.updateStatus(inquiryId, newStatus);
    inquiriesCache.clear();
    await fetchInquiries(page, {
      targetSearch: search,
      targetStatus: status,
      force: true,
    });
    return data;
  };

  const deleteInquiry = async (inquiryId) => {
    const data = await inquiriesApi.remove(inquiryId);
    inquiriesCache.clear();
    const nextTargetPage = inquiries.length === 1 && page > 1 ? page - 1 : page;
    await fetchInquiries(nextTargetPage, {
      targetSearch: search,
      targetStatus: status,
      force: true,
    });
    return data;
  };

  const refreshInquiries = () => {
    inquiriesCache.clear();
    fetchInquiries(page, {
      targetSearch: search,
      targetStatus: status,
      force: true,
    });
  };

  return {
    inquiries,
    page,
    perPage: PER_PAGE,
    total,
    totalPages,
    stats,
    loading,
    error,
    search,
    setSearch,
    status,
    setStatus,
    refreshInquiries,
    nextPage: () => {
      if (page < totalPages) {
        fetchInquiries(page + 1, {
          targetSearch: search,
          targetStatus: status,
        });
      }
    },
    prevPage: () => {
      if (page > 1) {
        fetchInquiries(page - 1, {
          targetSearch: search,
          targetStatus: status,
        });
      }
    },
    updateInquiryStatus,
    deleteInquiry,
  };
}