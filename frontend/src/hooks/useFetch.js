'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../utils/api';

/**
 * Custom hook to manage fetching from Express endpoints
 * @param {string} endpoint path target
 * @param {object} initialOptions request configuration options
 * @param {boolean} immediate whether to execute immediately on mount
 */
export function useFetch(endpoint, initialOptions = {}, immediate = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (executeOptions = {}) => {
      setLoading(true);
      setError(null);
      try {
        const mergedOptions = {
          ...initialOptions,
          ...executeOptions,
          headers: {
            ...initialOptions.headers,
            ...executeOptions.headers,
          },
        };
        const responseData = await apiRequest(endpoint, mergedOptions);
        setData(responseData);
        return { success: true, data: responseData };
      } catch (err) {
        setError(err.message || 'API request failed');
        return { success: false, error: err };
      } finally {
        setLoading(false);
      }
    },
    [endpoint, JSON.stringify(initialOptions)]
  );

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { data, loading, error, execute };
}
