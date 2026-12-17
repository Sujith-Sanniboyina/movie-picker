/**
 * 
 * This module provides the interface between the React frontend and the FastAPI backend
 * 
 * API Base URL is configured via environment variable VITE_API_URL.
 * During development, this defaults to http://localhost:8000.
 * In production (Vercel), this will point to the deployed backend URL.
 */

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function parseResponse(response) {
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

export async function authFetch(path, accessToken, options = {}) {
  if (!accessToken) {
    throw new Error("Sign-in required");
  }
  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${accessToken}`);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${API_URL}${path}`, { ...options, headers });
}

export async function searchMovies(query) {
  const response = await fetch(
    `${API_URL}/api/search?q=${encodeURIComponent(query)}`
  );
  return parseResponse(response);
}

export async function getRatings(accessToken) {
  const response = await authFetch("/api/ratings", accessToken);
  return parseResponse(response);
}

export async function saveRating(accessToken, tmdbId, rating) {
  const response = await authFetch("/api/ratings", accessToken, {
    method: "PUT",
    body: JSON.stringify({ tmdb_id: tmdbId, rating }),
  });
  return parseResponse(response);
}

export async function deleteRating(accessToken, tmdbId) {
  const response = await authFetch(`/api/ratings/${tmdbId}`, accessToken, {
    method: "DELETE",
  });
  return parseResponse(response);
}

export async function getWatchlist(accessToken) {
  const response = await authFetch("/api/watchlist", accessToken);
  return parseResponse(response);
}

export async function saveWatchlist(accessToken, tmdbId) {
  const response = await authFetch("/api/watchlist", accessToken, {
    method: "PUT",
    body: JSON.stringify({ tmdb_id: tmdbId }),
  });
  return parseResponse(response);
}

export async function deleteWatchlist(accessToken, tmdbId) {
  const response = await authFetch(`/api/watchlist/${tmdbId}`, accessToken, {
    method: "DELETE",
  });
  return parseResponse(response);
}