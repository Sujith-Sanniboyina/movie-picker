/**
 * 
 * This component renders a movie's information visually for the user
 * The information included are movie titles, directors, actors etc.
 */

import { useState } from "react";
import RatingInput from "./RatingInput";

export default function MovieCard({ movie }) {
  {/* Movie year - defaults to "—" if unavailable */}
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const [siteAverage, setSiteAverage] = useState(movie.site_rating_average);
  const [siteCount, setSiteCount] = useState(movie.site_rating_count);

  function handleRated(result) {
    setSiteAverage(result.site_rating_average);
    setSiteCount(result.site_rating_count);
  }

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
        {/* Title */}
        <h3 className="movie-title">
          {movie.title} <span className="movie-year">({year})</span>
        </h3>

        {/* Ratings */}
        <div className="rating-row">
          <span className="rating-badge">
            TMDB {movie.tmdb_rating != null ? movie.tmdb_rating.toFixed(1) : "—"}
          </span>

          <span className="rating-badge rating-badge--site">
            Our users {siteAverage != null ? `${siteAverage}/10` : "No ratings yet"}
            {siteCount > 0 && ` (${siteCount})`}
          </span>
        </div>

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

        <RatingInput tmdbId={movie.tmdb_id} onRated={handleRated} />
      </div>
    </article>
  );
}