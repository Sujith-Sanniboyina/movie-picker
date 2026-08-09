"""
tmdb_client.py
Everything related to talking to the TMDB API lives here.
"""
import time
import requests
import config

HEADERS = {
    "Authorization": f"Bearer {config.TMDB_READ_ACCESS_TOKEN}",
    "Content-Type": "application/json",
}


def _get(endpoint, params=None):
    """Internal helper: makes a GET request to TMDB and returns JSON (or None on failure)."""
    url = f"{config.TMDB_BASE_URL}/{endpoint}"
    try:
        response = requests.get(url, headers=HEADERS, params=params or {})
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"TMDB request failed ({endpoint}): {e}")
        return None


def get_popular_movies(page=1):
    """Returns a page of currently popular movies (~20 movies per page)."""
    return _get("movie/popular", {"page": page, "language": "en-US"})


def get_top_rated_movies(page=1):
    """Returns a page of TMDB's top rated movies."""
    return _get("movie/top_rated", {"page": page, "language": "en-US"})


def search_movie(title):
    """Searches TMDB by title and returns the first (best) match, or None."""
    data = _get("search/movie", {"query": title, "include_adult": False})
    if data and data.get("results"):
        return data["results"][0]
    return None


def get_movie_details(tmdb_id):
    """
    Fetches full details for one movie, including cast/crew (credits)
    and keywords, in a single API call.
    """
    return _get(f"movie/{tmdb_id}", {"append_to_response": "credits,keywords"})


def format_movie(details):
    """
    Converts a raw TMDB movie-details response into the flat shape
    our Supabase 'movies' table expects.
    """
    credits = details.get("credits", {})
    cast = [person["name"] for person in credits.get("cast", [])[:5]]
    directors = [
        person["name"] for person in credits.get("crew", [])
        if person.get("job") == "Director"
    ]
    genres = [g["name"] for g in details.get("genres", [])]
    keywords = [
        kw["name"] for kw in details.get("keywords", {}).get("keywords", [])[:5]
    ]

    return {
        "tmdb_id": details["id"],
        "title": details.get("title"),
        "overview": details.get("overview"),
        "release_date": details.get("release_date") or None,
        "runtime": details.get("runtime"),
        "vote_average": details.get("vote_average"),
        "popularity": details.get("popularity"),
        "poster_path": details.get("poster_path"),
        "genres": genres,
        "directors": directors,
        "cast": cast,
        "keywords": keywords,
    }


def fetch_and_format(tmdb_id):
    """Convenience: get details for a movie ID and format it, with basic rate limiting."""
    details = get_movie_details(tmdb_id)
    time.sleep(0.25)  # be nice to TMDB's rate limit
    if not details:
        return None
    return format_movie(details)