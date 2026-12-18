import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'TV Shows', to: '/tv-shows' },
  { label: 'Movies', to: '/movies' },
  { label: 'New & Popular', to: '/new-popular' },
  { label: 'My List', to: '/my-list' },
];

const MOCK_NOTIFICATIONS = [
  {
    id: 'notif-1',
    tag: 'New Arrival',
    title: 'Neon Horizon: Season 2',
    subtitle: 'All 8 episodes now streaming in 4K Ultra HD.',
    time: 'Today',
  },
  {
    id: 'notif-2',
    tag: 'New Arrival',
    title: 'The Midnight Signal',
    subtitle: 'Top 10 thriller film added to your region.',
    time: '2 days ago',
  },
  {
    id: 'notif-3',
    tag: 'New Arrival',
    title: 'Echoes of Kyoto',
    subtitle: 'Critically acclaimed limited series premieres now.',
    time: 'This week',
  },
];

function isImageUrl(value) {
  return (
    typeof value === 'string' &&
    (value.startsWith('http://') ||
      value.startsWith('https://') ||
      value.startsWith('/') ||
      value.startsWith('data:'))
  );
}

function ProfileAvatar({ profile, sizeClass = 'w-8 h-8' }) {
  const avatar = profile?.avatar;
  const name = profile?.name || 'User';
  const color = profile?.avatarColor || '#E50914';

  if (isImageUrl(avatar)) {
    return (
      <img
        src={avatar}
        alt={name}
        className={`${sizeClass} rounded object-cover bg-zinc-800`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} rounded flex items-center justify-center font-bold text-white text-sm select-none shrink-0`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {avatar && avatar.length <= 2 ? avatar : name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/**
 * Fixed top navigation bar with scroll transition, expandable URL-synced search,
 * notifications dropdown, profile menu, and responsive mobile drawer.
 */
export default function Navbar() {
  const { activeProfile, user, switchProfile, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [scrolled, setScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 50 : false
  );
  const [searchOpen, setSearchOpen] = useState(
    () => location.pathname === '/search' && Boolean(searchParams.get('q'))
  );
  const [searchValue, setSearchValue] = useState(() =>
    location.pathname === '/search' ? searchParams.get('q') || '' : ''
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Track scroll position for solid navbar transition
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keep Navbar search input synchronized with `/search?q=` URL parameter
  useEffect(() => {
    if (location.pathname === '/search') {
      const urlQuery = searchParams.get('q') || '';
      setSearchValue(urlQuery);
      if (urlQuery) {
        setSearchOpen(true);
      }
    } else {
      setSearchValue('');
    }
  }, [location.pathname, searchParams]);

  // Close menus on route navigation
  useEffect(() => {
    setNotifOpen(false);
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Focus input when search bar expands
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Close popovers on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target) &&
        !searchValue
      ) {
        setSearchOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
        if (!searchValue) {
          setSearchOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [searchValue]);

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchValue(value);

    if (value.trim()) {
      navigate(`/search?q=${encodeURIComponent(value)}`, {
        replace: location.pathname === '/search',
      });
    } else if (location.pathname === '/search') {
      navigate('/search', { replace: true });
    }
  };

  const handleSearchToggle = () => {
    if (searchOpen && !searchValue) {
      setSearchOpen(false);
      return;
    }
    setSearchOpen(true);
    setNotifOpen(false);
    setProfileMenuOpen(false);
  };

  const handleClearSearch = () => {
    setSearchValue('');
    if (location.pathname === '/search') {
      navigate('/search', { replace: true });
    }
    searchInputRef.current?.focus();
  };

  const handleSwitchProfile = () => {
    setProfileMenuOpen(false);
    switchProfile();
  };

  const handleSignOut = () => {
    setProfileMenuOpen(false);
    logout();
    switchProfile();
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || mobileMenuOpen
          ? 'bg-[#141414]/95 backdrop-blur-md shadow-lg'
          : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-4 md:px-10 h-16 md:h-[68px] flex items-center justify-between gap-4">
        {/* Left: Brand & Desktop Links */}
        <div className="flex items-center gap-6 lg:gap-9">
          <Link
            to="/"
            className="text-netflix-red font-black tracking-tighter text-2xl md:text-3xl select-none hover:opacity-90 transition-opacity"
            aria-label="Netflix Home"
          >
            NETFLIX
          </Link>

          <nav
            className="hidden md:flex items-center gap-5 lg:gap-6"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 text-sm transition-colors duration-200 ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-zinc-300 hover:text-white font-normal'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-netflix-red"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right: Search, Notifications, Profile & Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Expandable Search */}
          <div
            ref={searchContainerRef}
            className={`relative flex items-center transition-all duration-300 rounded ${
              searchOpen
                ? 'bg-black/80 border border-white/70 pl-2.5 pr-2 py-1 w-44 sm:w-64'
                : 'border border-transparent'
            }`}
          >
            <button
              type="button"
              onClick={handleSearchToggle}
              aria-label="Search titles"
              aria-expanded={searchOpen}
              className="p-1.5 text-zinc-200 hover:text-white transition-colors shrink-0"
            >
              <Search className="w-5 h-5" />
            </button>

            {searchOpen && (
              <>
                <label htmlFor="navbar-search-input" className="sr-only">
                  Search movies and TV shows
                </label>
                <input
                  id="navbar-search-input"
                  ref={searchInputRef}
                  type="text"
                  value={searchValue}
                  onChange={handleSearchChange}
                  placeholder="Titles, people, genres"
                  className="w-full bg-transparent text-sm text-white placeholder-zinc-400 focus:outline-none ml-1.5"
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                    className="p-1 text-zinc-400 hover:text-white transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
          </div>

          {/* Notifications Bell */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileMenuOpen(false);
              }}
              aria-label="Notifications"
              aria-expanded={notifOpen}
              aria-haspopup="true"
              className="relative p-1.5 text-zinc-200 hover:text-white transition-colors rounded-full hover:bg-white/10"
            >
              <Bell className="w-5 h-5" />
              <span
                className="absolute top-1 right-1 w-2 h-2 rounded-full bg-netflix-red ring-2 ring-[#141414]"
                aria-hidden="true"
              />
            </button>

            {notifOpen && (
              <div
                role="menu"
                aria-label="New Arrival notifications"
                className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] rounded-lg bg-[#141414]/95 backdrop-blur-md border border-zinc-700/80 shadow-2xl overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    Notifications
                  </span>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-netflix-red">
                    New Arrivals
                  </span>
                </div>
                <ul className="divide-y divide-zinc-800/80">
                  {MOCK_NOTIFICATIONS.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => setNotifOpen(false)}
                        className="w-full text-left px-4 py-3 hover:bg-zinc-800/80 transition-colors flex items-start gap-3"
                      >
                        <span className="mt-0.5 p-2 rounded-md bg-netflix-red/15 text-netflix-red shrink-0">
                          <Sparkles className="w-4 h-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                            {item.tag} • {item.time}
                          </span>
                          <span className="block text-sm font-semibold text-white truncate mt-0.5">
                            {item.title}
                          </span>
                          <span className="block text-xs text-zinc-400 mt-0.5 line-clamp-2">
                            {item.subtitle}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Active Profile Dropdown */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-label={`Account menu for ${activeProfile?.name || 'Profile'}`}
              aria-expanded={profileMenuOpen}
              aria-haspopup="true"
              className="flex items-center gap-1.5 p-1 rounded hover:bg-white/10 transition-colors group"
            >
              <ProfileAvatar profile={activeProfile} />
              <ChevronDown
                className={`w-4 h-4 text-zinc-300 transition-transform duration-200 hidden sm:block ${
                  profileMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {profileMenuOpen && (
              <div
                role="menu"
                aria-label="Profile options"
                className="absolute right-0 mt-3 w-60 rounded-lg bg-[#141414]/95 backdrop-blur-md border border-zinc-700/80 shadow-2xl overflow-hidden z-50"
              >
                <div className="px-4 py-3 border-b border-zinc-800 flex items-center gap-3">
                  <ProfileAvatar profile={activeProfile} sizeClass="w-9 h-9" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white truncate">
                        {activeProfile?.name || 'Profile'}
                      </p>
                      {activeProfile?.isKids && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-sky-500/20 text-sky-300 border border-sky-400/30">
                          Kids
                        </span>
                      )}
                    </div>
                    {user?.email && (
                      <p className="text-xs text-zinc-400 truncate">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="py-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSwitchProfile}
                    className="w-full px-4 py-2.5 text-left text-sm text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors flex items-center gap-3"
                  >
                    <Users className="w-4 h-4 text-zinc-400" />
                    <span>Switch Profile</span>
                  </button>

                  <Link
                    to="/my-list"
                    role="menuitem"
                    onClick={() => setProfileMenuOpen(false)}
                    className="w-full px-4 py-2.5 text-left text-sm text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors flex items-center gap-3"
                  >
                    <Bookmark className="w-4 h-4 text-zinc-400" />
                    <span>My List</span>
                  </Link>
                </div>

                <div className="border-t border-zinc-800 py-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="w-full px-4 py-2.5 text-left text-sm text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors flex items-center gap-3"
                  >
                    <LogOut className="w-4 h-4 text-zinc-400" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setNotifOpen(false);
              setProfileMenuOpen(false);
            }}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-1.5 text-zinc-200 hover:text-white transition-colors rounded hover:bg-white/10"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Navigation Drawer */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-out border-t border-zinc-800/80 bg-[#141414]/98 backdrop-blur-md ${
          mobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 pointer-events-none border-t-transparent'
        }`}
      >
        <nav
          className="px-4 py-3 flex flex-col gap-1"
          aria-label="Mobile Navigation"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-md text-sm transition-colors ${
                  isActive
                    ? 'bg-zinc-800 text-white font-semibold border-l-2 border-netflix-red'
                    : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
