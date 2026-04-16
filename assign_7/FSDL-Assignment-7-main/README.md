# College Event Review System - Campus Voice

Full-stack platform for student reviews of college events with authentication, analytics, AI summaries, real-time updates, and admin panel.

## Tech Stack
- **Frontend:** React + Vite + React Router + Recharts + Socket.IO Client + react-hot-toast
- **Backend:** Node.js + Express + Mongoose + JWT + Socket.IO + Zod
- **Database:** MongoDB

## Features

| Feature | Description |
|---------|-------------|
| Authentication | JWT-based signup/login with role-based access (User/Admin) |
| Review CRUD | Create, edit, delete reviews with ownership protection |
| Like/Dislike | Upvote/downvote reviews, sort by most liked |
| Event Management | Admin panel for creating, updating, deleting events with images |
| Search & Filter | Search events by name, sort by date/rating/name |
| Analytics Dashboard | Rating distribution charts, pie charts, monthly trends (Recharts) |
| AI Review Summary | OpenAI-powered sentiment summary (falls back to local analysis) |
| Real-Time Reviews | Socket.IO for live review updates without page refresh |
| Export | Download reviews as CSV or PDF |
| Pagination | Paginated review loading |
| Rate Limiting | express-rate-limit on API and review endpoints |
| Input Validation | Zod schema validation on all endpoints |
| PWA Support | Installable app with manifest and favicon |
| Google Maps | Event venue location embedding |
| Toast Notifications | User-friendly success/error notifications |

## Project Structure
```
backend/
  models/       # User, Event, Review schemas
  routes/       # authRoutes, eventRoutes, reviewRoutes, analyticsRoutes
  middleware/   # auth.js (JWT verification, role checking)
  server.js     # Express + Socket.IO entry point

frontend/
  src/
    context/    # AuthContext (JWT auth state management)
    pages/      # Login, Signup, AdminPanel
    components/ # Navbar, ReviewForm, ReviewList, AnalyticsDashboard
    api.js      # API client with all endpoints
    App.jsx     # Main homepage with event selection & reviews
    styles.css  # Full responsive styling
  public/       # manifest.json, favicon.svg
```

## Backend Setup
1. Open terminal in `backend`.
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Create `.env` from `.env.example`:
   ```powershell
   Copy-Item .env.example .env
   ```
4. Start backend:
   ```powershell
   npm run dev
   ```

Backend runs at `http://localhost:5000`.

## Frontend Setup
1. Open terminal in `frontend`.
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Create `.env` from `.env.example`:
   ```powershell
   Copy-Item .env.example .env
   ```
4. Start frontend:
   ```powershell
   npm run dev
   ```

Frontend runs at `http://localhost:5173`.

## API Endpoints

### Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/signup` | No | Register new user |
| POST | `/api/login` | No | Login, returns JWT |
| GET | `/api/me` | Yes | Get current user |

### Events
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/events` | No | List events (search, sort, filter) |
| GET | `/api/events/:id` | No | Get single event with stats |
| POST | `/api/events` | Admin | Create event |
| PUT | `/api/events/:id` | Admin | Update event |
| DELETE | `/api/events/:id` | Admin | Delete event + reviews |
| GET | `/api/seed-events` | No | Seed default events |

### Reviews
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/events/:id/reviews` | No | Get reviews (paginated, sorted) |
| POST | `/api/events/:id/reviews` | Optional | Create review |
| PUT | `/api/reviews/:id` | Yes | Edit review (owner only) |
| DELETE | `/api/reviews/:id` | Yes | Delete review (owner/admin) |
| POST | `/api/reviews/:id/like` | Yes | Toggle like |
| POST | `/api/reviews/:id/dislike` | Yes | Toggle dislike |

### Analytics & Export
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/events/:id/analytics` | No | Rating distribution & trends |
| POST | `/api/events/:id/summary` | No | AI review summary |
| GET | `/api/events/:id/reviews/export/csv` | No | Download CSV |
| GET | `/api/events/:id/reviews/export/pdf` | No | Download PDF |

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/college_event_reviews
JWT_SECRET=your-jwt-secret-key
CORS_ORIGIN=http://localhost:5173
OPENAI_API_KEY=sk-your-key-here (optional)
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GOOGLE_MAPS_KEY=your-key (optional)
```
