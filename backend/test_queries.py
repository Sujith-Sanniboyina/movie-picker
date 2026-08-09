"""
test_queries.py
Runs a few basic queries against the DB to prove everything works end to end.

Run it with:
    python test_queries.py
"""
import config
import database


def main():
    config.check_config()

    movies = database.get_all_movies(limit=500)
    print(f"\nTotal movies in DB: {len(movies)}")

    print("\nFirst 5 movies:")
    for m in movies[:5]:
        year = (m.get("release_date") or "????")[:4]
        print(f"  - {m['title']} ({year}) | rating: {m.get('vote_average')}")

    print("\nSearching for 'matrix':")
    for m in database.search_by_title("matrix"):
        print(f"  - {m['title']}")

    print("\nMovies tagged 'Comedy':")
    for m in database.get_by_genre("Comedy", limit=5):
        print(f"  - {m['title']}")

    print("\nGenre counts:")
    genre_counts = {}
    for m in movies:
        for genre in (m.get("genres") or []):
            genre_counts[genre] = genre_counts.get(genre, 0) + 1
    for genre, count in sorted(genre_counts.items(), key=lambda x: -x[1]):
        print(f"  {genre}: {count}")


if __name__ == "__main__":
    main()