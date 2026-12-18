import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { useApp } from '../context/AppContext';

/**
 * Displays titles saved by the currently active profile.
 */
export default function MyListPage() {
  const { myList = [], activeProfile } = useApp();

  return (
    <div className="min-h-screen bg-netflix-black text-white pt-24 md:pt-28 pb-16 px-4 md:px-10">
      <div className="max-w-[1600px] mx-auto space-y-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl md:text-4xl font-bold tracking-tight">
            My List
          </h1>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs md:text-sm font-semibold bg-zinc-800 text-zinc-200 border border-zinc-700">
            {myList.length} {myList.length === 1 ? 'title' : 'titles'}
          </span>
          {activeProfile?.name && (
            <span className="text-sm text-zinc-400 sm:ml-auto">
              Profile: <span className="text-zinc-200">{activeProfile.name}</span>
            </span>
          )}
        </div>

        {myList.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 px-6 rounded-xl bg-netflix-dark/60 border border-zinc-800">
            <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4 text-zinc-400">
              <Bookmark className="w-8 h-8" />
            </div>
            <h2 className="text-xl md:text-2xl font-semibold text-white">
              Your list is empty
            </h2>
            <p className="text-sm md:text-base text-zinc-400 mt-2 max-w-md">
              Add movies and TV shows to My List as you browse so you can easily
              come back and watch them anytime.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center justify-center px-6 py-3 rounded-md bg-netflix-red hover:bg-netflix-red-hover text-white text-sm font-semibold transition-colors"
            >
              Browse Titles
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {myList.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
