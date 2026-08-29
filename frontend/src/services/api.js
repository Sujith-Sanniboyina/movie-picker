/**
 * 
 * This module provides the interface between the React frontend and the FastAPI backend
 * 
 * API Base URL is configured via environment variable VITE_API_URL.
 * During development, this defaults to http://localhost:8000.
 * In production (Vercel), this will point to the deployed backend URL.
 */

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function searchMovies(query) {
  const response = await fetch(
    `${API_URL}/api/search?q=${encodeURIComponent(query)}`
  );
  if (!response.ok) {
    throw new Error(`Search failed: ${response.status}`);
  }
  return response.json(); // { query, count, results }
}
 
export async function submitRating(tmdbId, rating) {
  const response = await fetch(`${API_URL}/api/ratings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tmdb_id: tmdbId, rating }),
  });
  if (!response.ok) {
    throw new Error(`Rating submission failed: ${response.status}`);
  }
  return response.json(); // { tmdb_id, site_rating_average, site_rating_count }
}