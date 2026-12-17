"""
database.py
All Supabase read/write logic lives here so the rest of the app
never has to write raw queries.
"""
import json
from supabase import create_client
import config

_client = None


def get_client():
    """Returns a single shared Supabase client (created on first use)."""
    global _client
    if _client is None:
        _client = create_client(config.SUPABASE_URL, config.SUPABASE_SERVICE_KEY)
    return _client


def movie_exists(tmdb_id):
    """Returns True if a movie with this TMDB id is already in the DB."""
    result = get_client().table("movies").select("tmdb_id").eq("tmdb_id", tmdb_id).execute()
    return len(result.data) > 0


def insert_movie(movie: dict):
    """Inserts one movie (a dict from tmdb_client.format_movie) into the DB."""
    try:
        result = get_client().table("movies").insert(movie).execute()
        return result.data
    except Exception as e:
        print(f"Insert failed for '{movie.get('title')}': {e}")
        return None


def get_all_movies(limit=200):
    """Returns up to `limit` movies from the DB."""
    result = get_client().table("movies").select("*").limit(limit).execute()
    return result.data


def search_by_title(query, limit=10):
    """Case-insensitive search by (partial) title."""
    result = (
        get_client()
        .table("movies")
        .select("*")
        .ilike("title", f"%{query}%")
        .limit(limit)
        .execute()
    )
    return result.data


def get_by_genre(genre, limit=20):
    """Returns movies whose genres list contains the given genre."""
    result = (
        get_client()
        .table("movies")
        .select("*")
        .contains("genres", json.dumps([genre]))
        .limit(limit)
        .execute()
    )
    return result.data


def get_ratings(user_id):
    result = (
        get_client()
        .table("ratings")
        .select("tmdb_id,rating,created_at")
        .eq("user_id", user_id)
        .execute()
    )
    return result.data


def upsert_rating(user_id, tmdb_id, rating):
    result = (
        get_client()
        .table("ratings")
        .upsert(
            {"user_id": user_id, "tmdb_id": tmdb_id, "rating": rating},
            on_conflict="user_id,tmdb_id",
        )
        .execute()
    )
    return result.data


def delete_rating(user_id, tmdb_id):
    result = (
        get_client()
        .table("ratings")
        .delete()
        .eq("user_id", user_id)
        .eq("tmdb_id", tmdb_id)
        .execute()
    )
    return result.data


def get_watchlist(user_id):
    result = (
        get_client()
        .table("watchlist")
        .select("tmdb_id,created_at")
        .eq("user_id", user_id)
        .execute()
    )
    return result.data


def upsert_watchlist(user_id, tmdb_id):
    result = (
        get_client()
        .table("watchlist")
        .upsert(
            {"user_id": user_id, "tmdb_id": tmdb_id},
            on_conflict="user_id,tmdb_id",
        )
        .execute()
    )
    return result.data


def delete_watchlist(user_id, tmdb_id):
    result = (
        get_client()
        .table("watchlist")
        .delete()
        .eq("user_id", user_id)
        .eq("tmdb_id", tmdb_id)
        .execute()
    )
    return result.data