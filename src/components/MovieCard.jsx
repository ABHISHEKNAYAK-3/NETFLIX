import { useEffect, useState } from 'react';
import { Check, Film, Info, Play, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function MovieCard({ movie }) {
  const { openMovieModal, toggleMyList, isInMyList, addToWatchHistory } = useApp();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [movie?.posterUrl, movie?.id]);

  if (!movie) return null;

  const inList = isInMyList(movie.id);

  const handleOpenDetails = () => {
    openMovieModal(movie, false);
  };

  const handlePlay = (e) => {
    e.stopPropagation();
    addToWatchHistory(movie);
    openMovieModal(movie, true);
  };

  const handleToggleList = (e) => {
    e.stopPropagation();
    toggleMyList(movie);
  };

  const handleInfoClick = (e) => {
    e.stopPropagation();
    openMovieModal(movie, false);
  };

  const handleKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleOpenDetails();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`View details for ${movie.title}`}
      onClick={handleOpenDetails}
      onKeyDown={handleKeyDown}
      className="group relative w-[140px] sm:w-[165px] md:w-[200px] shrink-0 aspect-[2/3] rounded-md overflow-hidden bg-netflix-dark cursor-pointer select-none transition-transform duration-300 ease-out hover:scale-105 hover:z-20 focus-within:z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white shadow-md hover:shadow-2xl"
    >
      {!imgError && movie.posterUrl ? (
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          aria-label={movie.title}
          className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-neutral-800 via-neutral-900 to-black border border-neutral-800"
        >
          <Film className="w-9 h-9 text-netflix-red mb-2 opacity-80" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-semibold text-neutral-200 line-clamp-3">
            {movie.title}
          </span>
        </div>
      )}

      {/* Hover / Focus Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-2.5 sm:p-3">
        <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-2 leading-tight mb-1">
          {movie.title}
        </h3>

        <div className="flex items-center gap-2 text-[11px] sm:text-xs mb-2.5">
          {movie.matchScore != null && (
            <span className="font-semibold text-emerald-400">
              {movie.matchScore}% Match
            </span>
          )}
          {movie.maturityRating && (
            <span className="px-1.5 py-0.5 text-[10px] font-medium border border-neutral-400/70 text-neutral-200 rounded-sm leading-none">
              {movie.maturityRating}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePlay}
              aria-label={`Play ${movie.title}`}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-black hover:bg-neutral-200 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-netflix-red"
            >
              <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleToggleList}
              aria-label={
                inList
                  ? `Remove ${movie.title} from My List`
                  : `Add ${movie.title} to My List`
              }
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-neutral-400 bg-neutral-900/80 text-white hover:border-white hover:bg-neutral-800 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {inList ? (
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={handleInfoClick}
            aria-label={`More info about ${movie.title}`}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-neutral-400 bg-neutral-900/80 text-white hover:border-white hover:bg-neutral-800 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
