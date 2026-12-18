import { MOVIES } from '../data/moviesData';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  PROFILES: {
    LIST: '/profiles',
    CREATE: '/profiles',
  },
  MOVIES: {
    FEATURED: '/movies/featured',
    BY_CATEGORY: (cat) => '/movies/category/' + cat,
    DETAIL: (id) => '/movies/' + id,
    SEARCH: '/movies/search',
    TRAILER: (id) => '/movies/' + id + '/trailer',
  },
  MY_LIST: {
    LIST: (profileId) => '/my-list/' + profileId,
    ADD: '/my-list',
    REMOVE: (movieId) => '/my-list/' + movieId,
  },
  WATCH_HISTORY: {
    LIST: (profileId) => '/history/' + profileId,
    RECORD: '/history',
  },
};

const REQUEST_TIMEOUT_MS = 8000;
const AUTH_TOKEN_KEY = 'netflix_auth_token';
const MOCK_MY_LIST_PREFIX = 'netflix_mock_mylist_';
const MOCK_HISTORY_PREFIX = 'netflix_mock_history_';
const memoryStore = new Map();

function getStorageItem(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return memoryStore.get(key) ?? null;
}

function setStorageItem(key, value) {
  memoryStore.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage write errors in restricted environments
  }
}

function readMockCollection(storageKey) {
  const raw = getStorageItem(storageKey);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeMockCollection(storageKey, items) {
  setStorageItem(storageKey, JSON.stringify(items));
  return items;
}

function simulateDelay() {
  const delayMs = 150 + Math.floor(Math.random() * 101);
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

function isUnreachableError(error) {
  if (!error) return true;
  if (error.name === 'AbortError' || error.name === 'TypeError') return true;
  if (typeof error.status === 'number') return error.status >= 500;
  return true;
}

/**
 * Executes a real API request when mock mode is disabled and falls back
 * cleanly to simulated async mock responses when mock mode is active or
 * the backend server is unreachable.
 */
async function withMockFallback(apiCall, mockFactory) {
  if (USE_MOCK_API) {
    await simulateDelay();
    return mockFactory();
  }

  try {
    return await apiCall();
  } catch (error) {
    if (!isUnreachableError(error)) {
      throw error;
    }
    console.warn('[API] Backend unreachable, falling back to mock data:', error.message);
    await simulateDelay();
    return mockFactory();
  }
}

function matchesGenre(movie, genre) {
  if (!genre || genre === 'All') return true;
  const target = genre.toLowerCase();
  return Array.isArray(movie.genres)
    ? movie.genres.some((g) => g.toLowerCase() === target)
    : false;
}

/**
 * Lightweight HTTP client wrapping fetch with an 8-second AbortController timeout
 * and automatic Bearer token injection from localStorage.
 */
export const apiClient = {
  async request(endpoint, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    const token = getStorageItem(AUTH_TOKEN_KEY);
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };

    const url = endpoint.startsWith('http')
      ? endpoint
      : `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const fetchOptions = {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    };

    if (
      fetchOptions.body &&
      typeof fetchOptions.body === 'object' &&
      !(fetchOptions.body instanceof FormData)
    ) {
      fetchOptions.body = JSON.stringify(fetchOptions.body);
    }

    try {
      const response = await fetch(url, fetchOptions);

      if (response.status === 204) {
        return null;
      }

      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? await response.json().catch(() => null)
        : await response.text().catch(() => null);

      if (!response.ok) {
        const message =
          (payload && typeof payload === 'object' && (payload.message || payload.error)) ||
          `Request failed with status ${response.status}`;
        const err = new Error(message);
        err.status = response.status;
        err.data = payload;
        throw err;
      }

      return payload;
    } catch (error) {
      if (error.name === 'AbortError') {
        const timeoutError = new Error(`Request timed out after ${REQUEST_TIMEOUT_MS}ms`);
        timeoutError.name = 'AbortError';
        throw timeoutError;
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  },
};

/**
 * Fetches the featured hero movie or TV show.
 */
export async function fetchFeaturedMovie() {
  return withMockFallback(
    () => apiClient.request(API_ENDPOINTS.MOVIES.FEATURED),
    () => MOVIES.find((movie) => movie.categories.includes('trending')) || MOVIES[0]
  );
}

/**
 * Fetches movies and shows belonging to a given category key.
 */
export async function fetchCatalogByCategory(categoryKey) {
  return withMockFallback(
    () => apiClient.request(API_ENDPOINTS.MOVIES.BY_CATEGORY(encodeURIComponent(categoryKey))),
    () => MOVIES.filter((movie) => movie.categories.includes(categoryKey))
  );
}

/**
 * Fetches titles filtered by mediaType ('movie' | 'tv' | 'newPopular' | 'all') and genre.
 */
export async function fetchMoviesByType(mediaType, genre = 'All') {
  const params = new URLSearchParams();
  if (mediaType && mediaType !== 'all') params.set('type', mediaType);
  if (genre && genre !== 'All') params.set('genre', genre);
  const qs = params.toString();

  return withMockFallback(
    () => apiClient.request(`${API_ENDPOINTS.MOVIES.SEARCH}${qs ? `?${qs}` : ''}`),
    () =>
      MOVIES.filter((movie) => {
        const typeMatch =
          !mediaType || mediaType === 'all'
            ? true
            : mediaType === 'newPopular'
              ? movie.categories.includes('newPopular')
              : movie.mediaType === mediaType;
        return typeMatch && matchesGenre(movie, genre);
      })
  );
}

/**
 * Fetches detailed metadata for a single movie or TV show by ID.
 */
export async function fetchMovieById(id) {
  return withMockFallback(
    () => apiClient.request(API_ENDPOINTS.MOVIES.DETAIL(id)),
    () => MOVIES.find((movie) => movie.id === Number(id)) || null
  );
}

/**
 * Searches titles by text query (title, overview, genres, cast) and optional genre filter.
 */
export async function searchMovies(query, genre = 'All') {
  const params = new URLSearchParams();
  if (query && query.trim()) params.set('q', query.trim());
  if (genre && genre !== 'All') params.set('genre', genre);
  const qs = params.toString();

  return withMockFallback(
    () => apiClient.request(`${API_ENDPOINTS.MOVIES.SEARCH}${qs ? `?${qs}` : ''}`),
    () => {
      const normalized = (query || '').trim().toLowerCase();
      return MOVIES.filter((movie) => {
        if (!matchesGenre(movie, genre)) return false;
        if (!normalized) return true;
        const haystack = [
          movie.title,
          movie.overview,
          ...(movie.genres || []),
          ...(movie.cast || []),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalized);
      });
    }
  );
}

/**
 * Fetches the saved "My List" titles for a specific profile.
 */
export async function fetchMyList(profileId) {
  const key = `${MOCK_MY_LIST_PREFIX}${profileId || 'default'}`;
  return withMockFallback(
    () => apiClient.request(API_ENDPOINTS.MY_LIST.LIST(encodeURIComponent(profileId))),
    () => readMockCollection(key)
  );
}

/**
 * Adds a movie or TV show to a profile's "My List".
 */
export async function addToMyListApi(profileId, movie) {
  const key = `${MOCK_MY_LIST_PREFIX}${profileId || 'default'}`;
  return withMockFallback(
    () =>
      apiClient.request(API_ENDPOINTS.MY_LIST.ADD, {
        method: 'POST',
        body: { profileId, movieId: movie?.id, movie },
      }),
    () => {
      const current = readMockCollection(key);
      if (!movie || current.some((item) => item.id === movie.id)) {
        return current;
      }
      return writeMockCollection(key, [movie, ...current]);
    }
  );
}

/**
 * Removes a movie or TV show from a profile's "My List".
 */
export async function removeFromMyListApi(profileId, movieId) {
  const key = `${MOCK_MY_LIST_PREFIX}${profileId || 'default'}`;
  const query = profileId ? `?profileId=${encodeURIComponent(profileId)}` : '';
  return withMockFallback(
    () =>
      apiClient.request(`${API_ENDPOINTS.MY_LIST.REMOVE(movieId)}${query}`, {
        method: 'DELETE',
      }),
    () => {
      const current = readMockCollection(key);
      const updated = current.filter((item) => item.id !== Number(movieId) && item.id !== movieId);
      return writeMockCollection(key, updated);
    }
  );
}

/**
 * Records a watched title in the profile's watch history.
 */
export async function recordWatchHistoryApi(profileId, movie) {
  const key = `${MOCK_HISTORY_PREFIX}${profileId || 'default'}`;
  const watchedAt = new Date().toISOString();
  return withMockFallback(
    () =>
      apiClient.request(API_ENDPOINTS.WATCH_HISTORY.RECORD, {
        method: 'POST',
        body: { profileId, movieId: movie?.id, watchedAt },
      }),
    () => {
      if (!movie) return readMockCollection(key);
      const current = readMockCollection(key).filter((item) => item.id !== movie.id);
      const entry = { ...movie, watchedAt };
      return writeMockCollection(key, [entry, ...current].slice(0, 30));
    }
  );
}

/**
 * Authenticates an existing user and returns { token, user }.
 */
export async function loginApi({ email, password }) {
  return withMockFallback(
    () =>
      apiClient.request(API_ENDPOINTS.AUTH.LOGIN, {
        method: 'POST',
        body: { email, password },
      }),
    () => {
      if (!email || !password) {
        const err = new Error('Email and password are required.');
        err.status = 400;
        throw err;
      }
      const cleanEmail = email.trim();
      const displayName = cleanEmail.split('@')[0] || 'Member';
      return {
        token: `mock-jwt-token-${Date.now()}`,
        user: {
          id: 'user-1',
          name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
          email: cleanEmail,
        },
      };
    }
  );
}

/**
 * Registers a new user account and returns { token, user }.
 */
export async function registerApi({ name, email, password }) {
  return withMockFallback(
    () =>
      apiClient.request(API_ENDPOINTS.AUTH.REGISTER, {
        method: 'POST',
        body: { name, email, password },
      }),
    () => {
      if (!email || !password) {
        const err = new Error('Email and password are required.');
        err.status = 400;
        throw err;
      }
      const cleanEmail = email.trim();
      const fallbackName = cleanEmail.split('@')[0] || 'Member';
      return {
        token: `mock-jwt-token-${Date.now()}`,
        user: {
          id: `user-${Date.now()}`,
          name: (name && name.trim()) || fallbackName,
          email: cleanEmail,
        },
      };
    }
  );
}
