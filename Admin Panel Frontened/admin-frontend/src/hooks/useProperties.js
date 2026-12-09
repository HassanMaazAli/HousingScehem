import { useState, useEffect, useCallback } from 'react';
import { propertiesApi } from '../api/properties.api';
import { createQueryCache } from '../utils/cache';

const PER_PAGE = 10;
const propertiesCache = createQueryCache(2 * 60 * 1000); // Cache pages for 2 minutes

export function useProperties() {
  const [properties, setProperties] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, active: 0, forSale: 0, forRent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [purpose, setPurpose] = useState('');
  const [status, setStatus] = useState('');

  const applyResponseData = (data, fallbackPage) => {
    setProperties(data.properties || []);
    setPage(data.page || fallbackPage);
    setTotal(data.total ?? 0);
    setTotalPages(data.totalPages || 1);
    setStats(data.stats || { total: data.total ?? 0, active: 0, forSale: 0, forRent: 0 });
  };

  const fetchProperties = useCallback(
    async (
      targetPage = 1,
      { targetSearch = '', targetPurpose = '', targetStatus = '', force = false } = {}
    ) => {
      const cacheKey = `${targetPage}:${targetSearch.trim().toLowerCase()}:${targetPurpose}:${targetStatus}`;

      if (!force) {
        const cached = propertiesCache.get(cacheKey);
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
        const data = await propertiesApi.getAll({
          page: targetPage,
          perPage: PER_PAGE,
          search: targetSearch,
          purpose: targetPurpose,
          status: targetStatus,
        });
        propertiesCache.set(cacheKey, data);
        applyResponseData(data, targetPage);
      } catch (err) {
        setError(err.message || 'Failed to load properties.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchProperties(1, {
      targetSearch: search,
      targetPurpose: purpose,
      targetStatus: status,
    });
  }, [fetchProperties, search, purpose, status]);

  const deleteProperty = async (propertyId) => {
    const data = await propertiesApi.remove(propertyId);
    propertiesCache.clear();
    const nextTargetPage = properties.length === 1 && page > 1 ? page - 1 : page;
    await fetchProperties(nextTargetPage, {
      targetSearch: search,
      targetPurpose: purpose,
      targetStatus: status,
      force: true,
    });
    return data;
  };

  const refreshProperties = () => {
    propertiesCache.clear();
    fetchProperties(page, {
      targetSearch: search,
      targetPurpose: purpose,
      targetStatus: status,
      force: true,
    });
  };

  return {
    properties,
    page,
    perPage: PER_PAGE,
    total,
    totalPages,
    stats,
    loading,
    error,
    search,
    setSearch,
    purpose,
    setPurpose,
    status,
    setStatus,
    refreshProperties,
    nextPage: () => {
      if (page < totalPages) {
        fetchProperties(page + 1, {
          targetSearch: search,
          targetPurpose: purpose,
          targetStatus: status,
        });
      }
    },
    prevPage: () => {
      if (page > 1) {
        fetchProperties(page - 1, {
          targetSearch: search,
          targetPurpose: purpose,
          targetStatus: status,
        });
      }
    },
    deleteProperty,
  };
}