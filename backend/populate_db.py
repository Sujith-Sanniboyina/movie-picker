"""
populate_db.py
Fetches movies from TMDB (popular + top-rated + a curated list) and
saves each one into the Supabase 'movies' table.

Run it with:
    python populate_db.py
"""
import config
import tmdb_client
import database

# A short hand-picked list so your DB has some well-known titles too,
# not just whatever TMDB currently considers "popular".
CLASSIC_TITLES = [
    "Inception",
    "The Dark Knight",
    "Pulp Fiction",
    "The Matrix",
    "Fight Club",
    "The Godfather",
    "Parasite",
    "Spirited Away",
]

POPULAR_PAGES = 2     # ~20 movies per page
TOP_RATED_PAGES = 1


def save_movie_by_tmdb_id(tmdb_id, stats):
    if database.movie_exists(tmdb_id):
        stats["skipped"] += 1
        return

    movie = tmdb_client.fetch_and_format(tmdb_id)
    if not movie:
        stats["errors"] += 1
        return

    result = database.insert_movie(movie)
    if result:
        print(f"  saved: {movie['title']}")
        stats["saved"] += 1
    else:
        stats["errors"] += 1


def main():
    config.check_config()
    stats = {"saved": 0, "skipped": 0, "errors": 0}

    print("\nFetching popular movies...")
    for page in range(1, POPULAR_PAGES + 1):
        data = tmdb_client.get_popular_movies(page)
        if not data:
            continue
        for movie in data["results"]:
            save_movie_by_tmdb_id(movie["id"], stats)

    print("\nFetching top rated movies...")
    for page in range(1, TOP_RATED_PAGES + 1):
        data = tmdb_client.get_top_rated_movies(page)
        if not data:
            continue
        for movie in data["results"]:
            save_movie_by_tmdb_id(movie["id"], stats)

    print("\nFetching curated classics...")
    for title in CLASSIC_TITLES:
        found = tmdb_client.search_movie(title)
        if found:
            save_movie_by_tmdb_id(found["id"], stats)
        else:
            print(f"  couldn't find: {title}")
            stats["errors"] += 1

    print("\n--- Done ---")
    print(f"Saved:   {stats['saved']}")
    print(f"Skipped (already in DB): {stats['skipped']}")
    print(f"Errors:  {stats['errors']}")


if __name__ == "__main__":
    main()