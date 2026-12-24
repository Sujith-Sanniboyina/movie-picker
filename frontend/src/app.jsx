/**
 * 
 * The root component of the application
 * Manages the main state for movie search, loading, and error handling
 * Orchestrates the search flow from user input through API call to result display.
 * 
 * This component coordinates between all child components (Header, SearchBar, MovieCard, SkeletonCard)
 * 
 */
import { useState } from "react";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import MovieCard from "./components/MovieCard";
import SkeletonCard from "./components/SkeletonCard";
import Auth from "./components/Auth";
import { useSession } from "./hooks/useSession";
import { searchMovies } from "./services/api";
import "./App.css";

/** Number of skeleton cards to show while loading search results */
const SKELETON_COUNT = 3;

export default function App() {

    /**
     * 
     * Movie object JSON:
     * {
     *  tmdb_id: number,
     *   title: string,
     *   release_date: string,
     *   poster_url: string,
     *   overview: string,
     *   genres: string[],
     *   directors: string[],
     *   cast: string[]
     * }
     * 
     */


  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const session = useSession();
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("sign-in");

  function openAuth(mode = "sign-in") {
    setAuthMode(mode);
    setAuthOpen(true);
  }

  async function handleSearch(query) {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const data = await searchMovies(query);
      setMovies(data.results);
    } catch (err) {
      setError("Something went wrong reaching the server. Is the backend running?");
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <Header session={session} onOpenAuth={openAuth} />
      <Auth open={authOpen} initialMode={authMode} onClose={() => setAuthOpen(false)} />

      <main className="main">
        {/* Page Title and Subtitle */}
        <h1 className="page-title">Find a movie</h1>
        <p className="page-subtitle">Search by title, director, or actor.</p>

        {/* Search Input */}
        <SearchBar onSearch={handleSearch} disabled={loading} />

        {/* Error Display */}
        {error && <p className="error-text">{error}</p>}

        {/* Loading State */}
        {loading && (
          <div className="results-grid">
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && hasSearched && movies.length === 0 && !error && (
          <p className="empty-text">No movies found. Try a different search.</p>
        )}

        {/* Results */}
        {!loading && movies.length > 0 && (
          <div className="results-grid">
            {movies.map((movie) => (
              <MovieCard
                key={movie.tmdb_id}
                movie={movie}
                session={session}
                onRequireAuth={() => openAuth("sign-in")}
                accessToken={session?.access_token}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}