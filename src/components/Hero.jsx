import { useEffect, useState } from 'react';
import { Check, Info, Play, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * Full-bleed featured title hero banner with Netflix vignette overlays,
 * metadata row, trailer/info modal actions, and My List toggle.
 */
export default function Hero({ movie, loading = false }) {
  const { addToWatchHistory, openMovieModal, toggleMyList, isInMyList } =
    useApp();
  const [imageFailed, setImageFailed] = useState(false);

  const backdropSrc = movie?.backdropUrl || movie?.posterUrl || '';

  useEffect(() => {
    setImageFailed(false);
  }, [backdropSrc]);

  if (loading || !movie) {
    return (
      <section
        aria-label="Loading featured title"
        className="relative w-full h-[75vh] md:h-[85vh] bg-[#141414] overflow-hidden animate-pulse"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-[#181818] to-[#141414]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/40 to-transparent" />
        <div className="relative z-10 h-full max-w-[1600px] mx-auto px-4 md:px-10 flex flex-col justify-end pb-24 md:pb-32">
          <div className="max-w-2xl space-y-4">
            <div className="h-6 w-36 rounded-full bg-zinc-800" />
            <div className="h-12 md:h-16 w-4/5 rounded-md bg-zinc-800" />
            <div className="flex items-center gap-3">
              <div className="h-4 w-20 rounded bg-zinc-800" />
              <div className="h-4 w-12 rounded bg-zinc-800" />
              <div className="h-5 w-14 rounded bg-zinc-800" />
              <div className="h-4 w-16 rounded bg-zinc-800" />
            </div>
            <div className="space-y-2 pt-1">
              <div className="h-4 w-full rounded bg-zinc-800" />
              <div className="h-4 w-11/12 rounded bg-zinc-800" />
              <div className="h-4 w-3/4 rounded bg-zinc-800" />
            </div>
            <div className="flex items-center gap-3 pt-2">
              <div className="h-11 w-32 rounded-md bg-zinc-700" />
              <div className="h-11 w-36 rounded-md bg-zinc-800" />
              <div className="h-11 w-11 rounded-full bg-zinc-800" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const inMyList = isInMyList(movie.id);
  const badgeText = `Featured • ${movie.mediaType === 'tv' ? 'Series' : 'Film'}`;

  const handlePlay = () => {
    addToWatchHistory(movie);
    openMovieModal(movie, true);
  };

  const handleMoreInfo = () => {
    openMovieModal(movie, false);
  };

  return (
    <section
      aria-label={`Featured: ${movie.title}`}
      className="relative w-full h-[75vh] md:h-[85vh] min-h-[500px] bg-[#141414] overflow-hidden"
    >
      {/* Full-bleed Backdrop Image */}
      {backdropSrc && !imageFailed ? (
        <img
          src={backdropSrc}
          alt={movie.title}
          onError={() => setImageFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center select-none"
        />
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-[#1f1f1f] to-[#141414]"
          aria-hidden="true"
        />
      )}

      {/* Multi-layered Netflix Vignette Gradients */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/40 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#141414]/95 via-[#141414]/55 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent"
        aria-hidden="true"
      />

      {/* Foreground Content */}
      <div className="relative z-10 h-full max-w-[1600px] mx-auto px-4 md:px-10 flex flex-col justify-end pb-24 md:pb-32">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 text-xs font-semibold tracking-wider uppercase text-zinc-200">
            <span className="w-2 h-2 rounded-full bg-netflix-red" aria-hidden="true" />
            <span>{badgeText}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white drop-shadow-lg leading-tight">
            {movie.title}
          </h1>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm md:text-base text-zinc-200">
            {movie.matchScore != null && (
              <span className="text-emerald-400 font-semibold">
                {movie.matchScore}% Match
              </span>
            )}
            {movie.releaseYear && (
              <span className="text-zinc-300 font-medium">
                {movie.releaseYear}
              </span>
            )}
            {movie.maturityRating && (
              <span className="px-2 py-0.5 text-xs font-semibold rounded border border-zinc-400/70 text-zinc-200 bg-black/30">
                {movie.maturityRating}
              </span>
            )}
            {movie.duration && (
              <span className="text-zinc-300">{movie.duration}</span>
            )}
          </div>

          {/* Overview */}
          {movie.overview && (
            <p className="text-sm sm:text-base md:text-lg text-zinc-200/95 leading-relaxed line-clamp-3 drop-shadow">
              {movie.overview}
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handlePlay}
              className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-2.5 sm:py-3 rounded-md bg-white hover:bg-white/85 text-black font-bold text-sm sm:text-base transition-all duration-200 shadow-lg active:scale-[0.98]"
            >
              <Play className="w-5 h-5 fill-black text-black" />
              <span>Play</span>
            </button>

            <button
              type="button"
              onClick={handleMoreInfo}
              className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-2.5 sm:py-3 rounded-md bg-zinc-500/70 hover:bg-zinc-500/50 text-white font-semibold text-sm sm:text-base backdrop-blur-sm transition-all duration-200 shadow-lg active:scale-[0.98]"
            >
              <Info className="w-5 h-5" />
              <span>More Info</span>
            </button>

            <button
              type="button"
              onClick={() => toggleMyList(movie)}
              aria-pressed={inMyList}
              aria-label={
                inMyList
                  ? `Remove ${movie.title} from My List`
                  : `Add ${movie.title} to My List`
              }
              title={inMyList ? 'In My List' : 'Add to My List'}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-md bg-black/50 hover:bg-black/75 border border-white/40 hover:border-white text-white font-semibold text-sm sm:text-base backdrop-blur-sm transition-all duration-200 active:scale-[0.98]"
            >
              {inMyList ? (
                <Check className="w-5 h-5 text-emerald-400" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
              <span className="hidden sm:inline">
                {inMyList ? 'In My List' : 'My List'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
