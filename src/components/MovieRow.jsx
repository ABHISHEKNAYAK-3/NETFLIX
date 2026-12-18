import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';

const SKELETON_COUNT = 7;

export default function MovieRow({ title, movies = [], loading = false }) {
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();

    window.addEventListener('resize', updateScrollButtons);
    return () => {
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [updateScrollButtons, movies, loading]);

  if (!loading && movies.length === 0) {
    return null;
  }

  const handleScroll = (direction) => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const scrollAmount = Math.max(el.clientWidth * 0.8, 280);
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="relative px-4 sm:px-8 md:px-12 my-6 md:my-8">
      {title && (
        <h2 className="text-base sm:text-lg md:text-xl font-bold text-white mb-2 md:mb-3 tracking-tight">
          {title}
        </h2>
      )}

      <div className="group/row relative">
        {/* Left Arrow */}
        {!loading && canScrollLeft && (
          <button
            type="button"
            onClick={() => handleScroll('left')}
            aria-label={`Scroll ${title || 'movies'} left`}
            className="hidden md:flex items-center justify-center absolute left-0 top-2 bottom-2 z-30 w-11 bg-black/65 hover:bg-black/85 text-white rounded-r-md opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft className="w-7 h-7" aria-hidden="true" />
          </button>
        )}

        {/* Horizontal Scroll Container */}
        <div
          ref={scrollContainerRef}
          onScroll={updateScrollButtons}
          className="flex overflow-x-auto no-scrollbar gap-3 md:gap-4 scroll-smooth py-2"
        >
          {loading
            ? Array.from({ length: SKELETON_COUNT }).map((_, index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  className="w-[140px] sm:w-[165px] md:w-[200px] shrink-0 aspect-[2/3] animate-pulse bg-neutral-800 rounded-md"
                />
              ))
            : movies.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
        </div>

        {/* Right Arrow */}
        {!loading && canScrollRight && (
          <button
            type="button"
            onClick={() => handleScroll('right')}
            aria-label={`Scroll ${title || 'movies'} right`}
            className="hidden md:flex items-center justify-center absolute right-0 top-2 bottom-2 z-30 w-11 bg-black/65 hover:bg-black/85 text-white rounded-l-md opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight className="w-7 h-7" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
