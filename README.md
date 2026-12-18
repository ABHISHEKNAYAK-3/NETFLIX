# Netflix Clone — React & Tailwind CSS

A responsive, single-page Netflix-inspired streaming web application built with **React 18**, **Vite 6**, **React Router v6**, and **Tailwind CSS v3**. Upgraded from a vanilla HTML/CSS/JS prototype into a modular frontend with global state management, client-side routing, and a backend-ready REST API layer with automatic mock fallback.

> For a deep dive into how HTML, CSS, React, and Tailwind CSS communicate in this project—plus component diagrams and full API contracts—see **[ARCHITECTURE.md](./ARCHITECTURE.md)**.

---

## Features

- **Profile Picker & Auth Gate:** Netflix-style *"Who's watching?"* screen (`Alex`, `Sam`, `Kids`) with an inline Sign In / Register form wired to auth service endpoints.
- **Dynamic Hero Billboard:** Full-bleed featured title banner with gradient vignettes, metadata badges, **Play** (opens trailer autoplay), **More Info**, and **My List** toggle.
- **Interactive Movie Carousels:** Horizontal scrollable rows (`Trending Now`, `Top Picks for You`, `Action Movies`, `Comedy Movies`, `Horror Movies`, plus `Continue Watching`) with smart scroll-aware arrows and `animate-pulse` skeleton loaders.
- **Hover-Rich Movie Cards:** `2:3` poster cards with lazy loading, error fallbacks, match score, maturity rating, quick **Play**, **+ My List**, and **Info** actions.
- **Trailer & Details Modal:** Accessible dialog (`Escape` or backdrop click to close) with embedded YouTube trailers, synopsis, cast, genres, and *"More Like This"* recommendations.
- **Client-Side Routing & Filtering:** Dedicated views for **Home**, **TV Shows**, **Movies**, **New & Popular** (with genre filter pills), and **My List**.
- **Live Debounced Search:** Expandable navbar search bar synced to `/search?q=...` with 250ms debouncing and genre filtering.
- **Persistence & Feedback:** Profile-scoped **My List** and **Watch History** persisted in `localStorage` via React Context (`AppContext`), paired with toast notifications.
- **Backend-Ready API Layer:** Centralized `src/services/api.js` using `fetch`, 8s `AbortController` timeouts, `Authorization: Bearer` headers, and automatic mock fallback when offline or when `VITE_USE_MOCK_API=true`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **UI Library** | React 18 |
| **Build Tool** | Vite 6 |
| **Routing** | React Router v6 |
| **Styling** | Tailwind CSS v3 + PostCSS |
| **Icons** | Lucide React |
| **State Management** | React Context API (`AppContext`) + `localStorage` |

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS recommended) and `npm`

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/ABHISHEKNAYAK-3/NETFLIX.git
cd NETFLIX

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Other Scripts

```bash
npm run build     # Create an optimized production build in dist/
npm run preview   # Preview the production build locally
```

---

## Connecting a Backend (Optional)

Copy `.env.example` to `.env` and update the variables when your backend server (Node/Express, Django, Spring Boot, etc.) is ready:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_USE_MOCK_API=false
VITE_TMDB_API_KEY=
```

Key REST endpoint groups already wired in `src/services/api.js`:

- **Auth:** `POST /auth/login`, `POST /auth/register`, `POST /auth/logout`, `GET /auth/me`
- **Profiles:** `GET /profiles`, `POST /profiles`
- **Movies:** `GET /movies/featured`, `GET /movies/category/:cat`, `GET /movies/:id`, `GET /movies/search`, `GET /movies/:id/trailer`
- **My List:** `GET /my-list/:profileId`, `POST /my-list`, `DELETE /my-list/:movieId`
- **Watch History:** `GET /history/:profileId`, `POST /history`

---

## Project Structure

```text
NETFLIX/
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
├── ARCHITECTURE.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── components/     # Navbar, Hero, MovieRow, MovieCard, MovieModal, ProfileGate, Toast, Footer
    ├── context/        # AppContext (auth, profiles, myList, watchHistory, modal, toast)
    ├── data/           # Structured mock catalog (moviesData.js)
    ├── pages/          # HomePage, BrowsePage, MyListPage, SearchPage
    └── services/       # Backend-ready API client & mock fallbacks (api.js)
```
