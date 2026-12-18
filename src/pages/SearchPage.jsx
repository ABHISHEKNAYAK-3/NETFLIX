import { useEffect, useState } from 'react';
import { Search, SearchX, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { GENRE_FILTERS } from '../data/moviesData';
import { searchMovies } from '../services/api';

const SKELETON_ITEMS = Array.from({ length: 12 }, (_, index) => index);

function getGenreValue(genre) {
  if (typeof genre === 'string') return genre;
  return genre.value ?? genre.key ?? genre.id ?? genre.label ?? String(genre);
}

function getGenreLabel(genre) {
  if (typeof genre === 'string') return genre;
  return genre.label ?? genre.name ?? genre.title ?? String(genre);
}

/**
 * Interactive search page synced with `?q=` URL parameter,
 * offering a debounced search bar and genre filter pills.
 */
export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const defaultGenre =
    GENRE_FILTERS.length > 0 ? getGenreValue(GENRE_FILTERS[0]) : 'All';

  const [query, setQuery] = useState(urlQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(urlQuery);
  const [activeGenre, setActiveGenre] = useState(defaultGenre);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync local input when URL ?q= changes externally (e.g., Navbar search).
  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  // Debounce query input by 250ms and keep URL query string updated.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      const trimmed = query.trim();
      if (trimmed !== urlQuery.trim()) {
        if (trimmed) {
          setSearchParams({ q: query }, { replace: true });
        } else if (searchParams.has('q')) {
          setSearchParams({}, { replace: true });
        }
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query, urlQuery, searchParams, setSearchParams]);

  useEffect(() => {
    let cancelled = false;

    async function runSearch() {
      setLoading(true);
      try {
        const data = await searchMovies(debouncedQuery, activeGenre);
        if (!cancelled) {
          setResults(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Search failed:', error);
          setResults([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    runSearch();

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, activeGenre]);

  const handleReset = () => {
    setQuery('');
    setDebouncedQuery('');
    setActiveGenre(defaultGenre);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="min-h-screen bg-netflix-black text-white pt-24 md:pt-28 pb-16 px-4 md:px-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div className="space-y-4">
          <h1 className="text-2xl md:text-4xl font-bold tracking-tight">
            Search
          </h1>

          <div className="relative max-w-2xl">
            <label htmlFor="search-page-input" className="sr-only">
              Search titles, genres, or cast
            </label>
            <Search className="w-5 h-5 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="search-page-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, genres, or descriptions..."
              className="w-full pl-12 pr-11 py-3 rounded-lg bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter search by genre"
          >
            {GENRE_FILTERS.map((genre) => {
              const value = getGenreValue(genre);
              const label = getGenreLabel(genre);
              const isActive = activeGenre === value;

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveGenre(value)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-white text-black shadow-sm'
                      : 'bg-zinc-800/90 text-zinc-300 hover:bg-zinc-700 hover:text-white border border-zinc-700/60'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {!loading && (
          <p className="text-sm text-zinc-400">
            Showing <span className="text-white font-semibold">{results.length}</span>{' '}
            {results.length === 1 ? 'result' : 'results'}
            {debouncedQuery.trim() ? (
              <>
                {' '}
                for <span className="text-white">&ldquo;{debouncedQuery.trim()}&rdquo;</span>
              </>
            ) : null}
            {activeGenre !== defaultGenre ? (
              <>
                {' '}
                in <span className="text-white">{activeGenre}</span>
              </>
            ) : null}
          </p>
        )}

        {loading ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
            aria-label="Loading search results"
          >
            {SKELETON_ITEMS.map((item) => (
              <div
                key={item}
                className="aspect-[2/3] w-full rounded-md bg-zinc-800/80 animate-pulse"
              />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 px-6 rounded-xl bg-netflix-dark/60 border border-zinc-800">
            <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4 text-zinc-400">
              <SearchX className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-semibold text-white">
              No matching titles found
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-md">
              {debouncedQuery.trim()
                ? `Your search for "${debouncedQuery.trim()}" did not have any matches. Try different keywords or switch genres.`
                : 'No titles matched the selected genre filter.'}
            </p>
            {(query || activeGenre !== defaultGenre) && (
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 px-5 py-2.5 rounded-md bg-netflix-red hover:bg-netflix-red-hover text-white text-sm font-semibold transition-colors"
              >
                Clear Search & Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
