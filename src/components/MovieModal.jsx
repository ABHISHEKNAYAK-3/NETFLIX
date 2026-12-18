import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Film, Play, Plus, Star, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOVIES } from '../data/moviesData';

export default function MovieModal() {
  const {
    selectedMovie,
    autoPlayTrailer,
    closeMovieModal,
    toggleMyList,
    isInMyList,
    addToWatchHistory,
    openMovieModal,
  } = useApp();

  const [isPlaying, setIsPlaying] = useState(Boolean(autoPlayTrailer));
  const [heroImgError, setHeroImgError] = useState(false);
  const modalPanelRef = useRef(null);

  useEffect(() => {
    setIsPlaying(Boolean(autoPlayTrailer));
    setHeroImgError(false);
    if (modalPanelRef.current) {
      modalPanelRef.current.scrollTop = 0;
    }
  }, [selectedMovie, autoPlayTrailer]);

  useEffect(() => {
    if (!selectedMovie) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeMovieModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedMovie, closeMovieModal]);

  const similarMovies = useMemo(() => {
    if (!selectedMovie || !Array.isArray(MOVIES)) return [];
    const currentGenres = new Set(selectedMovie.genres || []);

    return MOVIES.filter(
      (item) =>
        item.id !== selectedMovie.id &&
        Array.isArray(item.genres) &&
        item.genres.some((genre) => currentGenres.has(genre))
    ).slice(0, 4);
  }, [selectedMovie]);

  if (!selectedMovie) return null;

  const inList = isInMyList(selectedMovie.id);
  const heroImage = selectedMovie.backdropUrl || selectedMovie.posterUrl;
  const castText = Array.isArray(selectedMovie.cast)
    ? selectedMovie.cast.join(', ')
    : selectedMovie.cast;
  const genresText = Array.isArray(selectedMovie.genres)
    ? selectedMovie.genres.join(', ')
    : selectedMovie.genres;

  const handlePlayTrailer = () => {
    addToWatchHistory(selectedMovie);
    setIsPlaying(true);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      closeMovieModal();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4 md:p-6 overflow-y-auto"
    >
      <div
        ref={modalPanelRef}
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl bg-netflix-dark text-white shadow-2xl border border-neutral-800"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={closeMovieModal}
          aria-label="Close modal"
          className="absolute top-3 right-3 z-30 w-9 h-9 rounded-full bg-neutral-900/85 hover:bg-neutral-800 text-white flex items-center justify-center border border-neutral-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Top Hero Area */}
        <div className="relative w-full aspect-video bg-black overflow-hidden">
          {isPlaying && selectedMovie.trailerYoutubeId ? (
            <iframe
              title={`${selectedMovie.title} trailer`}
              src={`https://www.youtube.com/embed/${selectedMovie.trailerYoutubeId}?autoplay=1&rel=0`}
              allow="autoplay; encrypted-media"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <>
              {!heroImgError && heroImage ? (
                <img
                  src={heroImage}
                  alt={selectedMovie.title}
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-neutral-800 via-neutral-900 to-black">
                  <Film className="w-14 h-14 text-netflix-red mb-2 opacity-80" aria-hidden="true" />
                  <span className="text-lg font-semibold text-neutral-300">
                    {selectedMovie.title}
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-netflix-dark via-netflix-dark/40 to-transparent" />

              <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-8 right-4 sm:right-8">
                <h2
                  id="movie-modal-title"
                  className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight drop-shadow mb-3 sm:mb-4"
                >
                  {selectedMovie.title}
                </h2>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePlayTrailer}
                    className="inline-flex items-center gap-2 px-5 py-2 sm:px-6 sm:py-2.5 rounded-md bg-white text-black font-semibold text-sm sm:text-base hover:bg-neutral-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-netflix-red"
                  >
                    <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" aria-hidden="true" />
                    <span>{selectedMovie.trailerYoutubeId ? 'Play Trailer' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleMyList(selectedMovie)}
                    aria-label={
                      inList
                        ? `Remove ${selectedMovie.title} from My List`
                        : `Add ${selectedMovie.title} to My List`
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-md bg-neutral-800/90 hover:bg-neutral-700 text-white border border-neutral-500 font-semibold text-sm sm:text-base transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {inList ? (
                      <>
                        <Check className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" aria-hidden="true" />
                        <span>In My List</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                        <span>My List</span>
                      </>
                    )}
                  </button>
                </div>

                {isPlaying && !selectedMovie.trailerYoutubeId && (
                  <p className="mt-2 text-xs text-neutral-300">
                    Trailer unavailable for this title. Added to your watch history.
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Details Body */}
        <div className="p-5 sm:p-8 space-y-6">
          {isPlaying && selectedMovie.trailerYoutubeId && (
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-neutral-800">
              <h2
                id="movie-modal-title"
                className="text-xl sm:text-2xl font-bold text-white"
              >
                {selectedMovie.title}
              </h2>
              <button
                type="button"
                onClick={() => toggleMyList(selectedMovie)}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-md bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-600 text-sm font-medium transition-colors"
              >
                {inList ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    <span>In My List</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>My List</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              {/* Metadata Badges */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                {selectedMovie.matchScore != null && (
                  <span className="font-bold text-emerald-400">
                    {selectedMovie.matchScore}% Match
                  </span>
                )}
                {selectedMovie.releaseYear && (
                  <span className="text-neutral-300">{selectedMovie.releaseYear}</span>
                )}
                {selectedMovie.maturityRating && (
                  <span className="px-2 py-0.5 text-xs font-semibold border border-neutral-500 text-neutral-200 rounded-sm">
                    {selectedMovie.maturityRating}
                  </span>
                )}
                {selectedMovie.duration && (
                  <span className="text-neutral-300">{selectedMovie.duration}</span>
                )}
                {selectedMovie.voteAverage != null && (
                  <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                    <Star className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>{Number(selectedMovie.voteAverage).toFixed(1)}</span>
                  </span>
                )}
              </div>

              {/* Overview */}
              {selectedMovie.overview && (
                <p className="text-sm sm:text-base text-neutral-200 leading-relaxed">
                  {selectedMovie.overview}
                </p>
              )}
            </div>

            {/* Cast & Genres */}
            <div className="space-y-3 text-sm">
              {castText && (
                <div>
                  <span className="text-neutral-400">Cast: </span>
                  <span className="text-neutral-200">{castText}</span>
                </div>
              )}
              {genresText && (
                <div>
                  <span className="text-neutral-400">Genres: </span>
                  <span className="text-neutral-200">{genresText}</span>
                </div>
              )}
            </div>
          </div>

          {/* More Like This */}
          {similarMovies.length > 0 && (
            <div className="pt-4 border-t border-neutral-800">
              <h3 className="text-base sm:text-lg font-bold text-white mb-4">
                More Like This
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {similarMovies.map((item) => (
                  <SimilarMovieCard
                    key={item.id}
                    movie={item}
                    onSelect={() => openMovieModal(item, false)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SimilarMovieCard({ movie, onSelect }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [movie.posterUrl, movie.backdropUrl, movie.id]);

  const imageSrc = movie.backdropUrl || movie.posterUrl;

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group text-left rounded-lg overflow-hidden bg-netflix-card hover:bg-neutral-700/80 border border-neutral-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white flex flex-col"
    >
      <div className="relative w-full aspect-video bg-neutral-900 overflow-hidden">
        {!imgError && imageSrc ? (
          <img
            src={imageSrc}
            alt={movie.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-neutral-900">
            <Film className="w-7 h-7 text-netflix-red opacity-80" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="p-2.5 flex-1 flex flex-col justify-between gap-1">
        <p className="text-xs sm:text-sm font-semibold text-white line-clamp-1">
          {movie.title}
        </p>
        <div className="flex items-center justify-between text-[11px] text-neutral-400">
          {movie.matchScore != null && (
            <span className="text-emerald-400 font-medium">{movie.matchScore}% Match</span>
          )}
          {movie.releaseYear && <span>{movie.releaseYear}</span>}
        </div>
      </div>
    </button>
  );
}
