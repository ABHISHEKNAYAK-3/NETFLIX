import { useEffect, useState } from 'react';
import { Film } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { GENRE_FILTERS } from '../data/moviesData';
import { fetchMoviesByType } from '../services/api';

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
 * Category browse page for TV Shows, Movies, and New & Popular,
 * complete with interactive genre filter pills and responsive grid.
 */
export default function BrowsePage({ title, mediaType }) {
  const defaultGenre =
    GENRE_FILTERS.length > 0 ? getGenreValue(GENRE_FILTERS[0]) : 'All';

  const [activeGenre, setActiveGenre] = useState(defaultGenre);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveGenre(defaultGenre);
  }, [mediaType, defaultGenre]);

  useEffect(() => {
    let cancelled = false;

    async function loadItems() {
      setLoading(true);
      try {
        const data = await fetchMoviesByType(mediaType, activeGenre);
        if (!cancelled) {
          setItems(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(`Failed to load ${mediaType} catalog:`, error);
          setItems([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadItems();

    return () => {
      cancelled = true;
    };
  }, [mediaType, activeGenre]);

  return (
    <div className="min-h-screen bg-netflix-black text-white pt-24 md:pt-28 pb-16 px-4 md:px-10">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl md:text-4xl font-bold tracking-tight">
              {title}
            </h1>
            {!loading && (
              <p className="text-sm text-zinc-400 mt-1">
                {items.length} {items.length === 1 ? 'title' : 'titles'}
                {activeGenre !== defaultGenre ? ` in ${activeGenre}` : ''}
              </p>
            )}
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter by genre"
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

        {loading ? (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
            aria-label="Loading titles"
          >
            {SKELETON_ITEMS.map((item) => (
              <div
                key={item}
                className="aspect-[2/3] w-full rounded-md bg-zinc-800/80 animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 px-4 rounded-xl bg-netflix-dark/60 border border-zinc-800">
            <div className="w-14 h-14 rounded-full bg-zinc-800 flex items-center justify-center mb-4 text-zinc-400">
              <Film className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-semibold text-white">
              No titles found
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-md">
              We couldn&apos;t find any titles matching{' '}
              <span className="text-zinc-200 font-medium">{activeGenre}</span> in{' '}
              {title}. Try selecting another genre.
            </p>
            {activeGenre !== defaultGenre && (
              <button
                type="button"
                onClick={() => setActiveGenre(defaultGenre)}
                className="mt-6 px-5 py-2.5 rounded-md bg-netflix-red hover:bg-netflix-red-hover text-white text-sm font-semibold transition-colors"
              >
                Reset Genre Filter
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {items.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
