import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_PROFILES } from '../data/moviesData';
import {
  addToMyListApi,
  loginApi,
  recordWatchHistoryApi,
  registerApi,
  removeFromMyListApi,
} from '../services/api';

const USER_STORAGE_KEY = 'netflix_user';
const ACTIVE_PROFILE_STORAGE_KEY = 'netflix_active_profile';
const MY_LIST_STORAGE_PREFIX = 'netflix_mylist_';
const HISTORY_STORAGE_PREFIX = 'netflix_history_';
const MAX_WATCH_HISTORY = 12;
const TOAST_DURATION_MS = 3000;

const AppContext = createContext(null);

function readStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage errors (e.g. quota exceeded or restricted storage)
  }
}

function getProfileId(profile) {
  return profile?.id ?? profile?.name ?? null;
}

function extractUserFromResponse(data) {
  if (!data) return null;
  if (data.user) {
    return data.token ? { ...data.user, token: data.token } : data.user;
  }
  return data;
}

/**
 * Global application state provider for authentication, profiles,
 * My List, watch history, movie modal state, and toast notifications.
 */
export function AppProvider({ children }) {
  const [user, setUser] = useState(() => readStorage(USER_STORAGE_KEY, null));
  const [profiles] = useState(DEFAULT_PROFILES);
  const [activeProfile, setActiveProfile] = useState(() =>
    readStorage(ACTIVE_PROFILE_STORAGE_KEY, null)
  );
  const [myList, setMyList] = useState([]);
  const [watchHistory, setWatchHistory] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [autoPlayTrailer, setAutoPlayTrailer] = useState(false);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);
  const profileId = getProfileId(activeProfile);

  // Hydrate profile-scoped My List and Watch History whenever activeProfile changes
  useEffect(() => {
    if (!profileId) {
      setMyList([]);
      setWatchHistory([]);
      return;
    }

    const storedList = readStorage(`${MY_LIST_STORAGE_PREFIX}${profileId}`, []);
    const storedHistory = readStorage(`${HISTORY_STORAGE_PREFIX}${profileId}`, []);

    setMyList(Array.isArray(storedList) ? storedList : []);
    setWatchHistory(
      Array.isArray(storedHistory) ? storedHistory.slice(0, MAX_WATCH_HISTORY) : []
    );
  }, [profileId]);

  // Clear pending toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    setToast({ id: Date.now(), message, type });

    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, TOAST_DURATION_MS);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await loginApi(credentials);
    const nextUser = extractUserFromResponse(response);
    setUser(nextUser);
    writeStorage(USER_STORAGE_KEY, nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await registerApi(payload);
    const nextUser = extractUserFromResponse(response);
    setUser(nextUser);
    writeStorage(USER_STORAGE_KEY, nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setActiveProfile(null);
    setMyList([]);
    setWatchHistory([]);
    writeStorage(USER_STORAGE_KEY, null);
    writeStorage(ACTIVE_PROFILE_STORAGE_KEY, null);
  }, []);

  const selectProfile = useCallback((profile) => {
    setActiveProfile(profile || null);
    writeStorage(ACTIVE_PROFILE_STORAGE_KEY, profile || null);
  }, []);

  const switchProfile = useCallback(() => {
    setActiveProfile(null);
    writeStorage(ACTIVE_PROFILE_STORAGE_KEY, null);
  }, []);

  const isInMyList = useCallback(
    (movieId) => myList.some((item) => item.id === movieId),
    [myList]
  );

  const toggleMyList = useCallback(
    (movie) => {
      if (!movie?.id) return;

      const exists = myList.some((item) => item.id === movie.id);
      const nextList = exists
        ? myList.filter((item) => item.id !== movie.id)
        : [movie, ...myList];

      setMyList(nextList);

      if (profileId) {
        writeStorage(`${MY_LIST_STORAGE_PREFIX}${profileId}`, nextList);
      }

      const title = movie.title || movie.name || 'Title';

      if (exists) {
        showToast(`Removed "${title}" from My List`, 'info');
        Promise.resolve(removeFromMyListApi(movie.id, profileId)).catch(() => {});
      } else {
        showToast(`Added "${title}" to My List`, 'success');
        Promise.resolve(addToMyListApi(movie, profileId)).catch(() => {});
      }
    },
    [myList, profileId, showToast]
  );

  const addToWatchHistory = useCallback(
    (movie) => {
      if (!movie?.id) return;

      setWatchHistory((prev) => {
        const nextHistory = [
          movie,
          ...prev.filter((item) => item.id !== movie.id),
        ].slice(0, MAX_WATCH_HISTORY);

        if (profileId) {
          writeStorage(`${HISTORY_STORAGE_PREFIX}${profileId}`, nextHistory);
        }

        return nextHistory;
      });

      Promise.resolve(recordWatchHistoryApi(movie, profileId)).catch(() => {});
    },
    [profileId]
  );

  const openMovieModal = useCallback((movie, autoPlay = false) => {
    setSelectedMovie(movie);
    setAutoPlayTrailer(Boolean(autoPlay));
  }, []);

  const closeMovieModal = useCallback(() => {
    setSelectedMovie(null);
    setAutoPlayTrailer(false);
  }, []);

  const value = useMemo(
    () => ({
      user,
      login,
      register,
      logout,
      profiles,
      activeProfile,
      selectProfile,
      switchProfile,
      myList,
      isInMyList,
      toggleMyList,
      watchHistory,
      addToWatchHistory,
      selectedMovie,
      autoPlayTrailer,
      openMovieModal,
      closeMovieModal,
      toast,
      showToast,
      dismissToast,
    }),
    [
      user,
      login,
      register,
      logout,
      profiles,
      activeProfile,
      selectProfile,
      switchProfile,
      myList,
      isInMyList,
      toggleMyList,
      watchHistory,
      addToWatchHistory,
      selectedMovie,
      autoPlayTrailer,
      openMovieModal,
      closeMovieModal,
      toast,
      showToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * Access global application context. Throws if used outside AppProvider.
 */
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
