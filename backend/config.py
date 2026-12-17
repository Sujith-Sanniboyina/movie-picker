"""
config.py
Loads settings from the .env file so the rest of the app can use them.
"""
import os
from dotenv import load_dotenv

load_dotenv()  # reads the .env file and loads it into the environment

TMDB_API_KEY = os.getenv("TMDB_API_KEY")
TMDB_READ_ACCESS_TOKEN = os.getenv("TMDB_READ_ACCESS_TOKEN")
TMDB_BASE_URL = "https://api.themoviedb.org/3"
TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY") or os.getenv(
    "SUPABASE_ANON_KEY"
)
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")


def check_config():
    """Raise a clear error if any required variable is missing from .env"""
    required = {
        "TMDB_API_KEY": TMDB_API_KEY,
        "TMDB_READ_ACCESS_TOKEN": TMDB_READ_ACCESS_TOKEN,
        "SUPABASE_URL": SUPABASE_URL,
        "SUPABASE_PUBLISHABLE_KEY": SUPABASE_PUBLISHABLE_KEY,
        "SUPABASE_SERVICE_KEY": SUPABASE_SERVICE_KEY,
    }
    missing = [name for name, value in required.items() if not value]
    if missing:
        raise ValueError(
            f"Missing values in your .env file: {', '.join(missing)}. "
            f"Check backend/.env against .env.example."
        )
    print("Config OK -- all keys found.")