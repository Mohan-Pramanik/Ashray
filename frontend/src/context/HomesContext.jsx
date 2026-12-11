import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const HomesContext = createContext(null);

export function HomesProvider({ children }) {
  const [homes, setHomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setError('');
    try {
      const data = await api.homes.list();
      setHomes(data.homes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ homes, loading, error, refresh }), [homes, loading, error, refresh]);
  return <HomesContext.Provider value={value}>{children}</HomesContext.Provider>;
}

export const useHomes = () => useContext(HomesContext);
