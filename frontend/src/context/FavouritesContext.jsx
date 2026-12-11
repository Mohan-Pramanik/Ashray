import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const FavouritesContext = createContext(null);

export function FavouritesProvider({ children }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [homes, setHomes] = useState([]);
  const [loading, setLoading] = useState(false);

  const userId = user?.id;
  const isGuest = user?.userType === 'guest';

  useEffect(() => {
    if (!userId || !isGuest) {
      setHomes([]);
      return;
    }
    let active = true;
    setLoading(true);
    api.favourites
      .list()
      .then((data) => active && setHomes(data.homes))
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [userId, isGuest]);

  const ids = useMemo(() => new Set(homes.map((h) => h._id)), [homes]);
  const isFav = useCallback((id) => ids.has(id), [ids]);

  const toggle = useCallback(
    async (home) => {
      const wasFav = ids.has(home._id);
      // Optimistic update, rolled back if the request fails
      setHomes((list) => (wasFav ? list.filter((h) => h._id !== home._id) : [...list, home]));
      try {
        if (wasFav) {
          await api.favourites.remove(home._id);
          toast(`Removed ${home.houseName} from favourites`, 'info');
        } else {
          await api.favourites.add(home._id);
          toast(`Saved ${home.houseName} to favourites`);
        }
      } catch (err) {
        setHomes((list) => (wasFav ? [...list, home] : list.filter((h) => h._id !== home._id)));
        toast(err.message, 'error');
      }
    },
    [ids, toast]
  );

  const value = useMemo(() => ({ homes, loading, isFav, toggle }), [homes, loading, isFav, toggle]);
  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}

export const useFavourites = () => useContext(FavouritesContext);
