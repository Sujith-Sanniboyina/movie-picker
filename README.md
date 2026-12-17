# Movie-Picker
A personal movie recommender that actually learns what you like. Rate movies, get quality recommendations, and never scroll endlessly again.

## The Problem

You sit down to watch a movie. You scroll Netflix, Hulu, Prime, HBOMax. You read descriptions. **25 minutes later**, you either watch something you've already seen or give up.

Existing solutions are broken:
- **Netflix** shows you what *they* want you to watch
- **IMDB/Letterboxd** shows you what's *popular*, not what *you* like
- **"Because you watched X"** is shallow collaborative filtering

**Movie-Picker** builds a real profile of your preferences and gets smarter with every rating.

## Features

- **Smart onboarding** — Rate 20 curated movies to establish your baseline taste
- **Tonight's Pick** — One personalized recommendation you'll probably love
- **You Might Have Missed** — Discover hidden gems aligned with your taste
- **Watchlist** — Save movies for later
- **"Not Interested"** — Negative feedback to refine recommendations
- **Transparent algorithm** — See *why* a movie was recommended
- **Streaming links** — Find where to watch (JustWatch integration)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Auth & Database | Supabase (Auth + PostgreSQL) |
| Backend | FastAPI (Python) |
| Frontend | React + Vite |
| APIs | TMDB + JustWatch |
| Hosting | Vercel (FE) + Render (BE) |

## Quick Start

### Prerequisites

- Python 3.9+
- Node.js 18+
- Supabase account (free)
- TMDB API key ([get one here](https://www.themoviedb.org/signup))
- JustWatch API key (optional, free)

### Environment Variables

#### Backend (`.env`)
```env
# Supabase
SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SERVICE_KEY=your_supabase_service_key

# APIs
TMDB_API_KEY=your_tmdb_api_key
JUSTWATCH_API_KEY=your_justwatch_api_key

# CORS
FRONTEND_URL=http://localhost:3000
```

#### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:8000
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/Sujith-Sanniboyina/movie-picker.git
cd movie-picker
```

2. **Backend setup**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

3. **Frontend setup**
```bash
cd frontend
npm install
```

4. **Database setup** (run in Supabase SQL editor)
```sql
-- See DATABASE_SCHEMA.md for full schema
```

5. **Run the app**
```bash
# Terminal 1: Backend
cd backend
uvicorn main:app --reload

# Terminal 2: Frontend
cd frontend
npm run dev
```

## Project Structure

```
movie-picker/
├── backend/
│   ├── main.py              # FastAPI entry point
│   ├── requirements.txt     # Python dependencies
│   ├── .env                 # Environment variables
│   ├── api/
│   │   ├── movies.py        # Movie endpoints
│   │   ├── recommendations.py
│   │   ├── ratings.py
│   │   └── watchlist.py
│   ├── core/
│   │   ├── auth.py          # Supabase auth
│   │   ├── config.py        # Settings
│   │   └── database.py      # DB connections
│   ├── services/
│   │   ├── tmdb.py          # TMDB API client
│   │   ├── justwatch.py     # JustWatch client
│   │   └── recommender.py   # Algorithm
│   └── models/
│       └── schemas.py       # Pydantic models
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   ├── Onboarding/
│   │   │   ├── Recommendations/
│   │   │   └── Watchlist/
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── supabase.js
│   │   └── styles/
│   ├── .env
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── DATABASE_SCHEMA.md       # Full SQL schema
├── API_SPEC.md              # Detailed API docs
└── README.md
```

## Recommendation Algorithm (v1)

Movies are scored using a weighted multi-dimensional approach:

| Factor | Weight | Description |
|--------|--------|-------------|
| Genre similarity | 40% | How closely genres match your preferences |
| Director match | 25% | Have you liked this director before? |
| Vibe similarity | 20% | Keywords like "plot twist," "visual stunning" |
| Actor match | 10% | Do you rate movies with this actor highly? |
| Popularity | 5% | Slight bias toward critically-acclaimed films |

Additional adjustments:
- **Recency decay** — Older films slightly down-weighted
- **Diversity boost** — Avoids same director/actor repeatedly

User taste profiles are updated after every rating.

## Database Schema (Core Tables)

```sql
-- Extended user profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  onboarding_complete BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User ratings (1-5 stars)
CREATE TABLE ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  movie_id TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, movie_id)
);

-- Negative signals
CREATE TABLE negative_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  movie_id TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, movie_id)
);

-- Watchlist
CREATE TABLE watchlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  movie_id TEXT NOT NULL,
  added_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, movie_id)
);

-- Denormalized taste profiles
CREATE TABLE taste_profiles (
  user_id UUID PRIMARY KEY REFERENCES profiles(id),
  genre_weights JSONB DEFAULT '{}',
  director_weights JSONB DEFAULT '{}',
  actor_weights JSONB DEFAULT '{}',
  vibe_weights JSONB DEFAULT '{}',
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/movies/search?q={query}` | Search movies |
| GET | `/api/movies/{movie_id}` | Get movie details + streaming links |
| GET | `/api/onboarding/movies` | Get 20 onboarding movies |
| POST | `/api/ratings` | Add/update rating |
| GET | `/api/ratings` | Get user's ratings |
| POST | `/api/negative-signals` | Mark "Not Interested" |
| GET | `/api/recommendations/tonight` | Get tonight's pick |
| GET | `/api/recommendations/missed` | Get "You Might Have Missed" |
| GET | `/api/taste/profile` | Get user taste profile |

## Success Metrics (MVP Targets)

| Metric | Target |
|--------|--------|
| Onboarding completion | >80% |
| 7-day retention | >40% |
| Avg "Tonight's Pick" rating | >3.5 stars |
| Watchlist additions per user | >3 |

## 🗺️ Roadmap

### MVP (in progress)
- [ ] Auth + Profiles
- [ ] Onboarding (20 ratings)
- [ ] Core recommendation engine
- [ ] Watchlist + Negative signals
- [ ] Streaming links
- [ ] Deploy to Vercel + Render

### Post-MVP
- [ ] Friend watch parties (sync playback)
- [ ] Group recommendations ("what should WE watch?")
- [ ] Social features (share ratings, follows)
- [ ] Taste insights ("You prefer A24 horror over Blumhouse")
- [ ] Weekly personalized digest emails

## Contributing

This is a solo/portfolio project, but feedback is welcome! Open an issue for:
- Bug reports
- Feature suggestions
- Algorithm improvements

## License

MIT

## Acknowledgments

- [TMDB](https://www.themoviedb.org/) for movie data
- [JustWatch](https://www.justwatch.com/) for streaming availability
- [Supabase](https://supabase.com/) for auth + database

---
