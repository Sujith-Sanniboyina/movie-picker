"""
    This module serves as the backend API layer, providing endpoints for the React frontend
    to interact with the movie database.
"""

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import os
import config
import database
import tmdb_client

# Initializes the FastAPI application
app = FastAPI(title="Movie-Picker API")

"""
    Cross-Origin Resource Sharing (CORS) configuration

    This allows the React development server to makerequests to this FastAPI backend
    Without this, the browser would block requests from the frontend due to same-origin policy restrictions

"""
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


"""
    Construct a full poster URL from the relative path.
    
    TMDB returns the relative poster path
    This function prepends the TMDB image base URL to create a complete URL that the browser can use to load the image

"""
def _full_poster_url(poster_path):
    if not poster_path:
        return None
    return f"{config.TMDB_IMAGE_BASE_URL}{poster_path}"


"""
    Determine if a movie matches a search query.
    
    The function checks if the query string appears in:
    1. The movie's title (case-insensitive)
    2. Any director's name
    3. Any cast member's name
"""
def _matches(movie, query_lower):
    if query_lower in (movie.get("title") or "").lower():
        return True
    if any(query_lower in name.lower() for name in (movie.get("directors") or [])):
        return True
    if any(query_lower in name.lower() for name in (movie.get("cast") or [])):
        return True
    return False


"""

    Transform the database movie object to the API response format.
    
    This function extracts only the fields that the frontend actually needs.
    This reduces payload size and prevents accidentally exposing of sensitive or unnecessary data.
    
    It also ensures data consistency in field naming between the database and the API response.

"""
def _to_response_shape(movie):
    return {
        "tmdb_id": movie["tmdb_id"],
        "title": movie["title"],
        "poster_url": _full_poster_url(movie.get("poster_path")),
        "overview": movie.get("overview"),
        "directors": movie.get("directors") or [],
        "cast": movie.get("cast") or [],
        "genres": movie.get("genres") or [],
        "release_date": movie.get("release_date"),
    }


"""
    Application startup event handler.
    
    This runs when the FastAPI server starts up.
    It validates that all required environment variables are set and logs a warning if any are missing
    
    This helps catch configuration issues early before the server starts handling requests

"""
@app.on_event("startup")
def startup_check():
    config.check_config()


"""
    Root endpoint for health checks and server status.
    
    This endpoint provides a quick way to verify that the API server is running and responding to requests
    It returns a simple status message without performing any database operations
    
"""
@app.get("/")
def root():
    return {"Status": "ok", "message": "Movie-Picker API is running"}


"""
    Search for movies by title, director name, or cast member name.
    
    This endpoint is the primary search interface for the frontend.
    It performs a search across multiple movie attributes and returns a list of matching movies
    
"""
@app.get("/api/search")
def search(q: str = Query(..., min_length=1)):
    query_lower = q.strip().lower()
    all_movies = database.get_all_movies(limit=1000)
    matches = [m for m in all_movies if _matches(m, query_lower)]
    results = [_to_response_shape(m) for m in matches]
    return {"query": q, "count": len(results), "results": results}