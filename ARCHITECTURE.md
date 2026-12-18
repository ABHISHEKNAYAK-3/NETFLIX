# Netflix Clone — Architecture & Developer Guide

A single-page streaming web application built with **React 18**, **Vite 6**, **React Router v6**, **Tailwind CSS v3**, and **Lucide React**, designed with a modular frontend architecture and a backend-ready REST API layer with automatic mock fallback.

---

## 1. Overview & Migration Summary

This project modernizes a static vanilla HTML/CSS/JS Netflix clone into a component-driven **Vite + React 18 + Tailwind CSS v3** Single-Page Application (SPA).

### Key Architectural Upgrades

| Area | Legacy Vanilla HTML/CSS/JS Pattern | Modern React + Vite + Tailwind SPA |
| --- | --- | --- |
| **Rendering & DOM** | Manual `document.querySelector` / `innerHTML` mutations | Declarative JSX components in `src/components/` & `src/pages/` rendered via React 18 `ReactDOM.createRoot` |
| **Routing** | Static HTML files or hash-only DOM toggling | Client-side routing via `react-router-dom` (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `useSearchParams`) |
| **Styling** | Hand-written global CSS stylesheets & media queries | Utility-first **Tailwind CSS v3** compiled via PostCSS with custom `netflix` color tokens (`#E50914`, `#141414`, `#181818`, `#2F2F2F`) and `Inter` font |
| **State Management** | Scattered global variables & ad-hoc DOM storage | Centralized `AppContext` (`AppProvider` / `useApp`) managing auth, profiles, My List, watch history, modal state, and toasts with `localStorage` persistence |
| **Data & Backend Readiness** | Hardcoded inline arrays mixed into UI scripts | Separated catalog dataset (`src/data/moviesData.js`) and HTTP service layer (`src/services/api.js`) with `AbortController` timeouts, Bearer auth headers, and mock fallback |
| **Media & Interactivity** | Basic static cards & simple popups | Profile selection & auth gate (`ProfileGate`), expandable URL-synced search, horizontal carousels with scroll-aware arrows, YouTube trailer modal, and `animate-pulse` skeletons |
| **Tooling & Bundling** | Direct browser `<script>` loading without bundling | ES module bundling, Fast Refresh HMR, and optimized production builds via **Vite** (`vite.config.js`) |

---

## 2. Project Folder Structure

```text
NETFLIX/
├── .env.example                 # Environment variable template (API base URL, mock flag, optional TMDB key)
├── index.html                   # HTML shell with #root mount point, Inter Google Font, and /src/main.jsx entry script
├── package.json                 # Project metadata, scripts (dev, build, preview), and dependencies
├── postcss.config.js            # PostCSS pipeline enabling tailwindcss and autoprefixer
├── tailwind.config.js           # Tailwind v3 content globs, custom netflix.* colors, and sans fontFamily
├── vite.config.js               # Vite configuration with @vitejs/plugin-react and dev server (port 5173, auto-open)
└── src/
    ├── App.jsx                  # Root component: BrowserRouter, AppProvider, AppShell, ProfileGate gating, and Routes
    ├── index.css                # Tailwind directives (@tailwind base/components/utilities) & custom layers (.no-scrollbar)
    ├── main.jsx                 # React 18 entry point mounting <App /> inside <React.StrictMode>
    ├── components/
    │   ├── Footer.jsx           # Responsive 4-column Netflix-style footer
    │   ├── Hero.jsx             # Full-bleed featured banner with vignettes, Play/More Info/My List actions, and skeleton state
    │   ├── MovieCard.jsx        # 2:3 poster card with lazy loading, fallback graphic, hover overlay, and quick actions
    │   ├── MovieModal.jsx       # Accessible detail dialog with YouTube trailer embed, metadata, and "More Like This" grid
    │   ├── MovieRow.jsx         # Horizontal scrollable carousel with left/right hover arrows and 7-card skeleton loader
    │   ├── Navbar.jsx           # Fixed top bar with scroll fade, NavLinks, URL-synced search, notifications, profile menu, and mobile drawer
    │   ├── ProfileGate.jsx      # "Who's watching?" profile selector with inline Sign In / Register form
    │   └── Toast.jsx            # Fixed bottom-right status notification pill
    ├── context/
    │   └── AppContext.jsx       # Global React Context & localStorage persistence for auth, profiles, lists, history, modal, and toasts
    ├── data/
    │   └── moviesData.js        # 28 catalog titles (MOVIES), CATEGORY_SECTIONS, DEFAULT_PROFILES, and GENRE_FILTERS
    ├── pages/
    │   ├── BrowsePage.jsx       # Category browse grid for TV Shows, Movies, and New & Popular with genre filter pills
    │   ├── HomePage.jsx         # Main landing view: Hero, optional Continue Watching row, and 5 category carousels
    │   ├── MyListPage.jsx       # Profile-scoped saved titles grid with empty-state CTA
    │   └── SearchPage.jsx       # Debounced (250ms) search page synced with ?q= query param and genre filters
    └── services/
        └── api.js               # Fetch-based API client (apiClient), API_ENDPOINTS map, and mock-fallback data functions
```

---

## 3. How HTML, CSS, React, and Tailwind CSS Communicate

### 3.1 Boot & Rendering Lifecycle (`index.html` → Vite → React → DOM)

1. **HTML Entry (`index.html`)**:
   - The browser loads `index.html`, sets base classes on `<body>` (`bg-[#141414] text-white antialiased selection:bg-red-600 selection:text-white`), loads the `Inter` font from Google Fonts, and renders an empty `<div id="root"></div>`.
   - `<script type="module" src="/src/main.jsx"></script>` instructs the browser to fetch the ES module entry point.
2. **Vite Dev Server / Production Bundler (`vite.config.js`)**:
   - During development (`npm run dev`), Vite serves native ES modules on port `5173`, transforms JSX via `@vitejs/plugin-react`, runs PostCSS/Tailwind on imported CSS, and provides Hot Module Replacement (HMR).
   - During production builds (`npm run build`), Vite bundles and minifies JS and CSS assets into static files referenced by `index.html`.
3. **React Mount (`src/main.jsx`)**:
   - Imports `src/index.css` (triggering CSS compilation) and `App` from `src/App.jsx`.
   - Calls `ReactDOM.createRoot(document.getElementById('root')).render(...)` wrapping `<App />` in `<React.StrictMode>`.
4. **Component Tree & Routing (`src/App.jsx`)**:
   - `<App />` wraps `<AppShell />` with `<BrowserRouter>` and `<AppProvider>`.
   - React evaluates JSX into a Virtual DOM tree. If `activeProfile` is `null`, `AppShell` renders `<ProfileGate />` and `<Toast />`; otherwise it renders `<ScrollToTop />`, `<Navbar />`, `<main>` with `<Routes>`, `<Footer />`, `<MovieModal />`, and `<Toast />`.
5. **Reconciliation & DOM Updates**:
   - Whenever React state or context changes (e.g., selecting a profile, scrolling, typing in search, or toggling My List), React computes the diff between the previous and next Virtual DOM trees and commits only the minimal required mutations to the browser DOM.

---

### 3.2 How Tailwind CSS Compiles & Styles Rendered Elements

1. **Content Scanning (`tailwind.config.js`)**:
   - Tailwind inspects all files matching:
     ```js
     content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}']
     ```
   - Every utility token written in HTML `class` attributes (`index.html`) or JSX `className` props (`src/**/*.jsx`) is extracted at build/HMR time.
2. **Theme Extension (`tailwind.config.js`)**:
   - Extends `theme.extend.colors.netflix` with `red` (`#E50914`), `red-hover` (`#F40612`), `black` (`#141414`), `dark` (`#181818`), and `card` (`#2F2F2F`), generating utilities such as `bg-netflix-black`, `bg-netflix-dark`, `bg-netflix-card`, `text-netflix-red`, and `hover:bg-netflix-red-hover`.
   - Extends `theme.extend.fontFamily.sans` to `['Inter', 'system-ui', 'sans-serif']`.
3. **PostCSS & Layer Injection (`postcss.config.js` + `src/index.css`)**:
   - `postcss.config.js` runs `tailwindcss` followed by `autoprefixer`.
   - `src/index.css` declares `@tailwind base;`, `@tailwind components;`, and `@tailwind utilities;`, and merges custom rules:
     - `@layer base`: sets `body` font family, `#141414` background, `#ffffff` color, and `overflow-x: hidden`.
     - `@layer utilities`: defines `.no-scrollbar` (`-ms-overflow-style: none; scrollbar-width: none;` and `::-webkit-scrollbar { display: none; }`) used on horizontal carousels while preserving scroll behavior.
4. **Result**: Unused utility classes are omitted; only referenced utilities plus base/custom layer rules are emitted into the stylesheet applied to the DOM elements rendered by React.

---

### 3.3 Dynamic Tailwind Class Toggling Driven by React State

React hooks (`useState`, `useEffect`, `useRef`) and `AppContext` dynamically compute `className` strings and conditional JSX so Tailwind classes respond immediately to user interaction:

- **Navbar Scroll Transition & Menus (`src/components/Navbar.jsx`)**:
  - A passive `scroll` listener updates `scrolled` (`window.scrollY > 50`). `<header>` toggles between `'bg-[#141414]/95 backdrop-blur-md shadow-lg'` (when `scrolled || mobileMenuOpen`) and `'bg-gradient-to-b from-black/80 to-transparent'`.
  - `searchOpen` toggles the search container between `'bg-black/80 border border-white/70 pl-2.5 pr-2 py-1 w-44 sm:w-64'` and `'border border-transparent'`.
  - `mobileMenuOpen` animates the mobile drawer between `'max-h-96 opacity-100'` and `'max-h-0 opacity-0 pointer-events-none border-t-transparent'`.
  - `profileMenuOpen` rotates the chevron icon via `rotate-180`.
- **MovieRow Scroll Arrows (`src/components/MovieRow.jsx`)**:
  - `scrollContainerRef` (`useRef`) reads `scrollLeft`, `scrollWidth`, and `clientWidth` inside `updateScrollButtons` (triggered on mount, `window` `resize`, and container `onScroll`).
  - `canScrollLeft` and `canScrollRight` control whether the left/right `<button>` elements mount when `!loading`.
  - The row wrapper uses Tailwind's named group (`group/row`) so arrow buttons stay hidden (`opacity-0`) until row hover (`group-hover/row:opacity-100`) or keyboard focus (`focus-visible:opacity-100`).
- **MovieModal Open/Close (`src/components/MovieModal.jsx`)**:
  - Reads `selectedMovie` and `autoPlayTrailer` from `useApp()`. When `selectedMovie` is `null`, the component returns `null`.
  - When a title is selected via `openMovieModal(movie, autoPlay)`, the modal renders a `fixed inset-0 z-50 bg-black/80 backdrop-blur-sm` dialog, sets `document.body.style.overflow = 'hidden'`, resets panel scroll via `modalPanelRef`, and closes on `Escape` or backdrop click (`closeMovieModal`).
- **Skeleton Loaders (`Hero.jsx`, `MovieRow.jsx`, `BrowsePage.jsx`, `SearchPage.jsx`)**:
  - While asynchronous API calls are pending (`loading === true`), components render Tailwind `animate-pulse` placeholder blocks matching final layout proportions (`Hero` full-bleed banner skeleton, `MovieRow` 7 `aspect-[2/3]` card skeletons, `BrowsePage` and `SearchPage` 12-item `SKELETON_ITEMS` responsive grids).

---

## 4. Frontend Component & Routing Architecture

### 4.1 Component & Routing Flow

```mermaid
flowchart TD
  Main["src/main.jsx (ReactDOM.createRoot)"] --> App["src/App.jsx (App)"]
  App --> Router["BrowserRouter"]
  Router --> Provider["AppProvider (AppContext)"]
  Provider --> Shell["AppShell"]

  Shell -->|"activeProfile is null"| Gate["ProfileGate (Who's watching? + Auth)"]
  Shell -->|"activeProfile is null"| ToastGate["Toast"]

  Shell -->|"activeProfile is set"| ScrollTop["ScrollToTop"]
  Shell -->|"activeProfile is set"| Nav["Navbar (Links, Search, Notifs, Profile Menu)"]
  Shell -->|"activeProfile is set"| RoutesNode["Routes"]
  Shell -->|"activeProfile is set"| Footer["Footer"]
  Shell -->|"activeProfile is set"| Modal["MovieModal (Trailer & Details)"]
  Shell -->|"activeProfile is set"| ToastMain["Toast"]

  RoutesNode -->|"/"| Home["HomePage (Hero + MovieRow carousels)"]
  RoutesNode -->|"/tv-shows"| BrowseTV["BrowsePage (mediaType: tv)"]
  RoutesNode -->|"/movies"| BrowseMovies["BrowsePage (mediaType: movie)"]
  RoutesNode -->|"/new-popular"| BrowseNew["BrowsePage (mediaType: newPopular)"]
  RoutesNode -->|"/my-list"| MyList["MyListPage"]
  RoutesNode -->|"/search"| Search["SearchPage (?q= synced)"]
  RoutesNode -->|"*"| Redirect["Navigate to / (replace)"]
```

### 4.2 Exported Components & Pages

- **Components (`src/components/`)**: `Navbar` (default), `Hero` (default), `MovieRow` (default), `MovieCard` (default), `MovieModal` (default), `ProfileGate` (default), `Toast` (default), `Footer` (default).
- **Pages (`src/pages/`)**: `HomePage` (default), `BrowsePage` (default), `MyListPage` (default), `SearchPage` (default).
- **Data (`src/data/moviesData.js`)**: `MOVIES` (28 titles), `CATEGORY_SECTIONS` (5 home sections: `trending`, `topPicks`, `action`, `comedy`, `horror`), `DEFAULT_PROFILES` (`Alex`, `Sam`, `Kids`), `GENRE_FILTERS` (`All`, `Action`, `Comedy`, `Horror`, `Drama`, `Sci-Fi`, `Thriller`).

### 4.3 Global State (`src/context/AppContext.jsx`)

`AppProvider` exposes global state via the `useApp()` hook (which throws if called outside `AppProvider`):

| State / Action | Description | Persistence (`localStorage`) |
| --- | --- | --- |
| `user`, `login`, `register`, `logout` | Account authentication state via `loginApi` / `registerApi`; `logout` clears user, active profile, `myList`, and `watchHistory`. | `netflix_user` |
| `profiles`, `activeProfile`, `selectProfile`, `switchProfile` | Initializes profiles from `DEFAULT_PROFILES`; gating in `AppShell` renders `ProfileGate` whenever `activeProfile` is `null`. | `netflix_active_profile` |
| `myList`, `isInMyList`, `toggleMyList` | Profile-scoped saved titles. Optimistically updates React state, shows a toast, and invokes `addToMyListApi` / `removeFromMyListApi`. | `netflix_mylist_<profileId>` |
| `watchHistory`, `addToWatchHistory` | Profile-scoped recently played titles (deduplicated, newest first, capped at `MAX_WATCH_HISTORY = 12`). Renders the `Continue Watching` row on `HomePage`. | `netflix_history_<profileId>` |
| `selectedMovie`, `autoPlayTrailer`, `openMovieModal`, `closeMovieModal` | Controls `MovieModal` visibility and whether the YouTube trailer embeds immediately on open. | In-memory |
| `toast`, `showToast`, `dismissToast` | Displays a single toast notification (`{ id, message, type }`) auto-dismissed after `TOAST_DURATION_MS = 3000` ms. | In-memory |

---

## 5. Backend Integration & REST API Endpoints

### 5.1 API Client & Mock Fallback (`src/services/api.js`)

- **Configuration**:
  - `API_BASE_URL`: Reads `import.meta.env.VITE_API_BASE_URL` (defaults to `'http://localhost:5000/api/v1'`).
  - `USE_MOCK_API`: `import.meta.env.VITE_USE_MOCK_API !== 'false'` (defaults to `true`, meaning mock mode is active unless explicitly set to `'false'`).
- **`apiClient.request(endpoint, options)`**:
  - Wraps native `fetch` with an `AbortController` timeout of `REQUEST_TIMEOUT_MS = 8000` ms (8 seconds).
  - Sets `'Content-Type': 'application/json'`.
  - Reads `netflix_auth_token` from `localStorage` (with in-memory fallback) and injects `Authorization: Bearer <token>` when present.
  - Automatically stringifies plain object request bodies (skipping `FormData`), handles `204 No Content`, parses JSON or text responses, and throws structured `Error` objects (`err.status`, `err.data`) on non-2xx responses.
- **Graceful Mock Fallback (`withMockFallback`)**:
  - When `USE_MOCK_API` is `true`, simulates a 150–250 ms network delay and resolves from `MOVIES` / `localStorage` (`netflix_mock_mylist_<profileId>`, `netflix_mock_history_<profileId>`).
  - When `USE_MOCK_API` is `false`, executes the real HTTP request; if the backend is unreachable (`AbortError`, `TypeError`, or HTTP `status >= 500`), logs a console warning and falls back to the mock factory instead of crashing the UI. Client errors (4xx) are re-thrown.

### 5.2 `API_ENDPOINTS` Reference

All paths below are relative to `API_BASE_URL` (default `http://localhost:5000/api/v1`):

| Group | Key | HTTP Method | Path | Parameters / Body & Usage in `src/services/api.js` |
| --- | --- | --- | --- | --- |
| **AUTH** | `LOGIN` | `POST` | `/auth/login` | Body `{ email, password }`; used by `loginApi` |
| **AUTH** | `REGISTER` | `POST` | `/auth/register` | Body `{ name, email, password }`; used by `registerApi` |
| **AUTH** | `LOGOUT` | `POST` *(endpoint constant)* | `/auth/logout` | Defined in `API_ENDPOINTS.AUTH.LOGOUT` |
| **AUTH** | `ME` | `GET` *(endpoint constant)* | `/auth/me` | Defined in `API_ENDPOINTS.AUTH.ME` |
| **PROFILES** | `LIST` | `GET` *(endpoint constant)* | `/profiles` | Defined in `API_ENDPOINTS.PROFILES.LIST` |
| **PROFILES** | `CREATE` | `POST` *(endpoint constant)* | `/profiles` | Defined in `API_ENDPOINTS.PROFILES.CREATE` |
| **MOVIES** | `FEATURED` | `GET` | `/movies/featured` | Used by `fetchFeaturedMovie()` |
| **MOVIES** | `BY_CATEGORY` | `GET` | `/movies/category/:cat` | `API_ENDPOINTS.MOVIES.BY_CATEGORY(cat)`; used by `fetchCatalogByCategory(categoryKey)` |
| **MOVIES** | `DETAIL` | `GET` | `/movies/:id` | `API_ENDPOINTS.MOVIES.DETAIL(id)`; used by `fetchMovieById(id)` |
| **MOVIES** | `SEARCH` | `GET` | `/movies/search` | Query `?type=&genre=` (`fetchMoviesByType`) or `?q=&genre=` (`searchMovies`) |
| **MOVIES** | `TRAILER` | `GET` *(endpoint constant)* | `/movies/:id/trailer` | `API_ENDPOINTS.MOVIES.TRAILER(id)` defined in `API_ENDPOINTS` |
| **MY_LIST** | `LIST` | `GET` | `/my-list/:profileId` | `API_ENDPOINTS.MY_LIST.LIST(profileId)`; used by `fetchMyList(profileId)` |
| **MY_LIST** | `ADD` | `POST` | `/my-list` | Body `{ profileId, movieId, movie }`; used by `addToMyListApi` |
| **MY_LIST** | `REMOVE` | `DELETE` | `/my-list/:movieId?profileId=...` | `API_ENDPOINTS.MY_LIST.REMOVE(movieId)`; used by `removeFromMyListApi` |
| **WATCH_HISTORY** | `LIST` | `GET` *(endpoint constant)* | `/history/:profileId` | `API_ENDPOINTS.WATCH_HISTORY.LIST(profileId)` defined in `API_ENDPOINTS` |
| **WATCH_HISTORY** | `RECORD` | `POST` | `/history` | Body `{ profileId, movieId, watchedAt }`; used by `recordWatchHistoryApi` |

### 5.3 Connecting a Real Backend (Node/Express, Django, or Spring Boot)

1. Copy `.env.example` to `.env` in the project root:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api/v1
   VITE_USE_MOCK_API=false
   VITE_TMDB_API_KEY=
   ```
2. Implement the REST routes under `/api/v1` (or update `VITE_API_BASE_URL` to match your server, e.g. `http://localhost:8000/api/v1` for Django or `http://localhost:8080/api/v1` for Spring Boot).
3. Enable **CORS** on your backend to allow requests from the Vite dev origin (`http://localhost:5173`), including the `Content-Type` and `Authorization` headers and `GET`, `POST`, `DELETE` methods.
4. Return JSON payloads matching the shapes consumed by the frontend:
   - **Auth (`/auth/login`, `/auth/register`)**: `{ token: "<jwt>", user: { id, name, email } }` (store JWT in `localStorage` under `netflix_auth_token` if your client reads Bearer tokens from `AUTH_TOKEN_KEY`).
   - **Movies (`/movies/*`)**: Title objects with `{ id, title, mediaType, categories, genres, releaseYear, maturityRating, duration, matchScore, voteAverage, overview, posterUrl, backdropUrl, trailerYoutubeId, cast }`.
5. Restart `npm run dev` so Vite reloads the updated `.env` values into `import.meta.env`.

---

## 6. Getting Started / Running Locally

### Prerequisites

- **Node.js** (LTS recommended, e.g., v18+ or v20+) and **npm**.

### Installation & Commands

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **(Optional) Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
   By default, `VITE_USE_MOCK_API` is treated as `true` even without a `.env` file, so the app works immediately out of the box.
3. **Start the development server**:
   ```bash
   npm run dev
   ```
   Starts Vite on `http://localhost:5173` and automatically opens the browser (`vite.config.js`).
4. **Build for production**:
   ```bash
   npm run build
   ```
   Generates the optimized static production bundle in `dist/`.
5. **Preview the production build locally**:
   ```bash
   npm run preview
   ```
