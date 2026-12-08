import { useState, useEffect, useCallback } from 'react';
import { usersApi } from '../api/users.api';
import { createQueryCache } from '../utils/cache';

const PER_PAGE = 10;
const usersCache = createQueryCache(2 * 60 * 1000); // Cache pages for 2 minutes

export function useUsers() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, verified: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const applyResponseData = (data, fallbackPage) => {
    setUsers(data.users || []);
    setPage(data.page || fallbackPage);
    setTotal(data.total ?? 0);
    setTotalPages(data.totalPages || 1);
    setStats(data.stats || { total: data.total ?? 0, verified: 0, pending: 0 });
  };

  const fetchUsers = useCallback(async (targetPage = 1, targetSearch = '', { force = false } = {}) => {
    const cacheKey = `${targetPage}:${targetSearch.trim().toLowerCase()}`;

    // 1. Return cached page immediately if available and not forced
    if (!force) {
      const cached = usersCache.get(cacheKey);
      if (cached) {
        setError('');
        applyResponseData(cached, targetPage);
        setLoading(false);
        return;
      }
    }

    // 2. Otherwise fetch from backend and store in cache
    setLoading(true);
    setError('');
    try {
      const data = await usersApi.getAll(targetPage, PER_PAGE, targetSearch);
      usersCache.set(cacheKey, data);
      applyResponseData(data, targetPage);
    } catch (err) {
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers(1, search);
  }, [fetchUsers, search]);

  const addUser = async (userData) => {
    const data = await usersApi.create(userData);
    usersCache.clear(); // Invalidate stale pages
    setSearch('');
    await fetchUsers(1, '', { force: true });
    return data;
  };

  const deleteUser = async (userId) => {
    const data = await usersApi.remove(userId);
    usersCache.clear(); // Invalidate stale pages
    const nextTargetPage = users.length === 1 && page > 1 ? page - 1 : page;
    await fetchUsers(nextTargetPage, search, { force: true });
    return data;
  };

  const refreshUsers = () => {
    usersCache.clear(); // Sync Data button forces a fresh fetch
    fetchUsers(page, search, { force: true });
  };

  return {
    users,
    page,
    perPage: PER_PAGE,
    total,
    totalPages,
    stats,
    loading,
    error,
    search,
    setSearch,
    refreshUsers,
    nextPage: () => {
      if (page < totalPages) fetchUsers(page + 1, search);
    },
    prevPage: () => {
      if (page > 1) fetchUsers(page - 1, search);
    },
    addUser,
    deleteUser,
  };
}