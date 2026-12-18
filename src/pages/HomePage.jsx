import { useEffect, useState } from 'react';
import Hero from '../components/Hero';
import MovieRow from '../components/MovieRow';
import { useApp } from '../context/AppContext';
import { CATEGORY_SECTIONS } from '../data/moviesData';
import { fetchCatalogByCategory, fetchFeaturedMovie } from '../services/api';

/**
 * Home landing page displaying the featured hero banner,
 * optional Continue Watching row, and category carousels.
 */
export default function HomePage() {
  const { watchHistory = [] } = useApp();
  const [featured, setFeatured] = useState(null);
  const [rows, setRows] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadHomeCatalog() {
      setLoading(true);
      try {
        const [featuredMovie, ...categoryLists] = await Promise.all([
          fetchFeaturedMovie(),
          ...CATEGORY_SECTIONS.map((section) => fetchCatalogByCategory(section.key)),
        ]);

        if (cancelled) return;

        const nextRows = {};
        CATEGORY_SECTIONS.forEach((section, index) => {
          nextRows[section.key] = categoryLists[index] || [];
        });

        setFeatured(featuredMovie || null);
        setRows(nextRows);
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to load home catalog:', error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadHomeCatalog();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-netflix-black text-white">
      <Hero movie={featured} loading={loading} />

      <div className="-mt-16 md:-mt-24 relative z-20 px-4 md:px-10 pb-12 space-y-8">
        {watchHistory.length > 0 && (
          <MovieRow title="Continue Watching" movies={watchHistory} />
        )}

        {CATEGORY_SECTIONS.map((section) => (
          <MovieRow
            key={section.key}
            title={section.title}
            movies={rows[section.key] || []}
            loading={loading}
          />
        ))}
      </div>
    </div>
  );
}
