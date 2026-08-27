/**
 * 
 * This component renders a movie's information visually for the user
 * The information included are movie titles, directors, actors etc.
 */

export default function MovieCard({ movie }) {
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

        {/* TODO: Future Feature
          Ratings will show here once the ratings table exists in the database.
          This will display user ratings and/or average ratings from other users. */}
      </div>
    </article>
  );
}