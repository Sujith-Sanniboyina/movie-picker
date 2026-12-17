import { useState } from "react";
import { saveRating } from "../services/api";

/**
 * 
 * This component renders a movie's information visually for the user
 * The information included are movie titles, directors, actors etc.
 */

export default function MovieCard({ movie, session, onRequireAuth, accessToken }) {
  const [rating, setRating] = useState(null);
  const [saving, setSaving] = useState(false);
  const [ratingError, setRatingError] = useState("");

  async function chooseRating(nextRating) {
    if (!session) {
      onRequireAuth();
      return;
    }
    setSaving(true);
    setRatingError("");
    try {
      await saveRating(accessToken, movie.tmdb_id, nextRating);
      setRating(nextRating);
    } catch {
      setRatingError("Could not save your rating.");
    } finally {
      setSaving(false);
    }
  }

  {/* Movie year - defaults to "—" if unavailable */}
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";

  return (
    <article className="movie-card">
      {/* Movie Poster */}
      <div className="movie-poster-wrap">
        {movie.poster_url ? (
          <img src={movie.poster_url} alt={`${movie.title} poster`} className="movie-poster" />
        ) : (
          <div className="movie-poster movie-poster--empty">No poster</div>
        )}
      </div>

      {/* Movie Details */}
      <div className="movie-details">
        <h3 className="movie-title">
          {movie.title} <span className="movie-year">({year})</span>
        </h3>

        {/* Director */}
        {movie.directors.length > 0 && (
          <p className="movie-meta">
            <span className="movie-meta-label">Director</span>{" "}
            {movie.directors.join(", ")}
          </p>
        )}

        {/* Cast multiple names */}
        {movie.cast.length > 0 && (
          <p className="movie-meta">
            <span className="movie-meta-label">Cast</span>{" "}
            {movie.cast.join(", ")}
          </p>
        )}

        {/* Genre */}
        {movie.genres.length > 0 && (
          <p className="movie-meta">
            <span className="movie-meta-label">Genres</span>{" "}
            {movie.genres.join(", ")}
          </p>
        )}

        {/* Overview / Summary */}
        <p className="movie-overview">{movie.overview || "No summary available."}</p>

        <div className="movie-rating">
          <span className="movie-rating-label">Your rating</span>
          <div className="movie-rating-stars" aria-label="Rate this movie">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={rating && star <= rating ? "rating-star rating-star--active" : "rating-star"}
                disabled={saving}
                aria-label={`${star} star${star === 1 ? "" : "s"}`}
                onClick={() => chooseRating(star)}
              >
                ★
              </button>
            ))}
          </div>
          {ratingError && <p className="rating-error" role="alert">{ratingError}</p>}
        </div>
      </div>
    </article>
  );
}