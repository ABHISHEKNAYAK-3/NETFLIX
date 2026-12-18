import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import Footer from './components/Footer';
import MovieModal from './components/MovieModal';
import Navbar from './components/Navbar';
import ProfileGate from './components/ProfileGate';
import Toast from './components/Toast';
import { AppProvider, useApp } from './context/AppContext';
import BrowsePage from './pages/BrowsePage';
import HomePage from './pages/HomePage';
import MyListPage from './pages/MyListPage';
import SearchPage from './pages/SearchPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppShell() {
  const { activeProfile } = useApp();

  if (!activeProfile) {
    return (
      <>
        <ProfileGate />
        <Toast />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-netflix-black text-white flex flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="min-h-screen flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/tv-shows"
            element={<BrowsePage title="TV Shows" mediaType="tv" />}
          />
          <Route
            path="/movies"
            element={<BrowsePage title="Movies" mediaType="movie" />}
          />
          <Route
            path="/new-popular"
            element={<BrowsePage title="New & Popular" mediaType="newPopular" />}
          />
          <Route path="/my-list" element={<MyListPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <MovieModal />
      <Toast />
    </div>
  );
}

/**
 * Root application component providing routing and global app state.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </BrowserRouter>
  );
}
