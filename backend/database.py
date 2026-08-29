"""
database.py
All Supabase read/write logic lives here so the rest of the app
never has to write raw queries.
"""
import json
from supabase import create_client
import config

_client = None


"""Returns a single shared Supabase client (created on first use)."""
def get_client():
    global _client
    if _client is None:
        _client = create_client(config.SUPABASE_URL, config.SUPABASE_SERVICE_KEY)
    return _client


"""Returns True if a movie with this TMDB id is already in the DB."""
def movie_exists(tmdb_id):
    result = get_client().table("movies").select("tmdb_id").eq("tmdb_id", tmdb_id).execute()
    return len(result.data) > 0

"""Inserts one movie (a dict from tmdb_client.format_movie) into the DB."""
def insert_movie(movie: dict):
    try:
        result = get_client().table("movies").insert(movie).execute()
        return result.data
    except Exception as e:
        print(f"Insert failed for '{movie.get('title')}': {e}")
        return None


"""Returns up to `limit` movies from the DB."""
def get_all_movies(limit=200):
    result = get_client().table("movies").select("*").limit(limit).execute()
    return result.data


"""Case-insensitive search by (partial) title."""
def search_by_title(query, limit=10):
    result = (
        get_client()
        .table("movies")
        .select("*")
        .ilike("title", f"%{query}%")
        .limit(limit)
        .execute()
    )
    return result.data


"""Returns movies whose genres list contains the given genre."""
def get_by_genre(genre, limit=20):
    result = (
        get_client()
        .table("movies")
        .select("*")
        .contains("genres", json.dumps([genre]))
        .limit(limit)
        .execute()
    )
    return result.data


"""Inserts one rating (1-10) for a movie. No user tracking yet -- see note in add_ratings_table.sql."""
def add_rating(tmdb_id: int, rating: int):
    result = (
        get_client()
        .table("ratings")
        .insert({"tmdb_id": tmdb_id, "rating": rating})
        .execute()
    )
    return result.data



"""Returns {tmdb_id, average, count} for one movie."""
def get_rating_summary(tmdb_id: int):
    result = (
        get_client()
        .table("ratings")
        .select("rating")
        .eq("tmdb_id", tmdb_id)
        .execute()
    )
    values = [row["rating"] for row in result.data]
    if not values:
        return {"tmdb_id": tmdb_id, "average": None, "count": 0}
    return {
        "tmdb_id": tmdb_id,
        "average": round(sum(values) / len(values), 1),
        "count": len(values),
    }
 

"""Fetches multiple ratings for many movies in one query and returns {tmdb_id: {average, count}} for lookups."""
def get_rating_summaries(tmdb_ids: list):
    if not tmdb_ids:
        return {}
 
    result = (
        get_client()
        .table("ratings")
        .select("tmdb_id, rating")
        .in_("tmdb_id", tmdb_ids)
        .execute()
    )
 
    grouped = {}
    for row in result.data:
        grouped.setdefault(row["tmdb_id"], []).append(row["rating"])
 
    summaries = {}
    for tmdb_id in tmdb_ids:
        values = grouped.get(tmdb_id, [])
        if values:
            summaries[tmdb_id] = {
                "average": round(sum(values) / len(values), 1),
                "count": len(values),
            }
        else:
            summaries[tmdb_id] = {"average": None, "count": 0}
    return summaries