/**
 * This component renders a visual skeleton of the layout of MovieCard
 * It provides a smooth loading experience by showing users where content will appear before it's actually loaded
 */

export default function SkeletonCard() {
  return (
    <article className="movie-card movie-card--skeleton">
      {/* Poster placeholder */}
      <div className="skeleton skeleton-poster" />

      {/* Details placeholder */}
      <div className="movie-details">
        {/* Title placeholder */}
        <div className="skeleton skeleton-line skeleton-line--title" />
        
        {/* Metadata lines */}
        <div className="skeleton skeleton-line skeleton-line--short" />
        <div className="skeleton skeleton-line skeleton-line--short" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line skeleton-line--short" />
      </div>
    </article>
  );
}