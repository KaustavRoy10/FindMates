# FindMates — Developer Guide

## Project Overview

FindMates is a social/community mobile web app for young professionals to find rooms and flatmates. This codebase contains a complete frontend (vanilla HTML/CSS/JS) and a Node.js + Express + MongoDB backend.

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | Vanilla HTML + CSS + JS | Zero build step, instant open in browser, easy to hand off |
| Backend | Node.js + Express | Lightweight, fast to set up, great ecosystem |
| Database | MongoDB + Mongoose | Flexible schema suits listings with variable fields |
| Auth | JWT (JSON Web Tokens) | Stateless, works well for mobile-first apps |
| File uploads | Multer | Simple local file handling; swap for S3 in production |

---

## Project Structure

```
findmates/
├── frontend/               # Everything the user sees
│   ├── index.html          # App shell — all 4 screens live here
│   ├── css/
│   │   ├── base.css        # Global variables, typography, shared components
│   │   ├── home.css        # Home feed, search bar, chips, filter drawer
│   │   ├── cards.css       # Listing card component
│   │   ├── listing-detail.css  # Full listing view
│   │   └── post-listing.css    # Post a listing form
│   └── js/
│       ├── app.js          # State, API client, navigation, shared helpers
│       ├── home.js         # Feed rendering, filter logic, mock data
│       ├── listing-detail.js   # Detail screen renderer
│       └── post-listing.js     # Post form logic + submission
│
└── backend/                # API server
    ├── server.js           # Express app entry point
    ├── .env.example        # Environment variable template
    ├── package.json
    ├── models/
    │   ├── User.js         # User schema (auth, profile, saved listings)
    │   └── Listing.js      # Listing schema (room details, filters, images)
    ├── routes/
    │   ├── auth.js         # POST /api/auth/register, /api/auth/login
    │   ├── listings.js     # GET/POST/PATCH/DELETE /api/listings
    │   └── users.js        # GET/PATCH /api/users/me, save/unsave listings
    └── middleware/
        └── auth.js         # JWT verification middleware
```

---

## Part 1: Run the Frontend (no backend needed)

The frontend works completely standalone with mock data built in.

### Steps

1. Open a terminal and navigate to the frontend folder:
   ```bash
   cd findmates/frontend
   ```

2. Open `index.html` in your browser. You can simply double-click the file, **or** for best results run a local server:
   ```bash
   # Option A — Python (comes pre-installed on Mac/Linux)
   python3 -m http.server 3000
   # Then open: http://localhost:3000

   # Option B — Node (if you have it)
   npx serve .
   # Then open the URL it gives you

   # Option C — VS Code
   Install the "Live Server" extension, right-click index.html → Open with Live Server
   ```

3. You should see the FindMates home feed with 4 sample listings. You can:
   - Tap any listing card to view the full detail screen
   - Use the filter drawer (top-right icon) to filter by type, gender, rent
   - Tap the "Post" tab to fill in and submit a new listing
   - The new listing appears immediately in the home feed

---

## Part 2: Run the Backend

### Prerequisites

- Node.js v18 or higher — download from https://nodejs.org
- MongoDB — either:
  - **Local**: Install from https://www.mongodb.com/try/download/community
  - **Cloud (easier)**: Create a free cluster at https://cloud.mongodb.com and copy your connection string

### Steps

1. Navigate to the backend folder:
   ```bash
   cd findmates/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up your environment variables:
   ```bash
   cp .env.example .env
   ```
   Then open `.env` and fill in:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/findmates
   JWT_SECRET=pick-any-long-random-string-here
   NODE_ENV=development
   ```
   If using MongoDB Atlas (cloud), your URI looks like:
   `mongodb+srv://username:password@cluster.mongodb.net/findmates`

4. Create the uploads folder (for listing photos):
   ```bash
   mkdir uploads
   ```

5. Start the server:
   ```bash
   # Production mode
   npm start

   # Development mode (auto-restarts on file changes)
   npm run dev
   ```

6. Test it's running:
   ```bash
   curl http://localhost:5000/api/health
   # Should return: {"status":"ok","app":"FindMates"}
   ```

---

## Part 3: Connect Frontend to Backend

Once the backend is running, open `frontend/js/app.js` and confirm line 1 points to your server:

```js
const API_BASE = 'http://localhost:5000/api';
```

The frontend will now try the real API first, and fall back to mock data if the server is unreachable. This means you can always develop the UI without the backend running.

---

## API Reference

### Auth
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | /api/auth/register | name, email, password, gender | Create account |
| POST | /api/auth/login | email, password | Login, returns JWT token |

### Listings
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/listings | No | Get listings (supports filters: city, type, gender, minRent, maxRent) |
| GET | /api/listings/:id | No | Get single listing |
| POST | /api/listings | Yes | Create listing (multipart/form-data) |
| PATCH | /api/listings/:id | Yes | Update your listing |
| DELETE | /api/listings/:id | Yes | Delete your listing |

### Users
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/users/me | Yes | Get your profile |
| PATCH | /api/users/me | Yes | Update your profile |
| POST | /api/users/save/:id | Yes | Save / unsave a listing |
| GET | /api/users/saved | Yes | Get all saved listings |

### Filter examples
```
GET /api/listings?city=Bengaluru&type=private_room&gender=male&maxRent=15000
GET /api/listings?city=Mumbai&minRent=8000&maxRent=20000&page=2
```

---

## What's Working Right Now

- Home feed with listing cards
- Filter drawer (type, gender, rent range)
- Category chips (All, Shared, Private, Full flat, Studio)
- Tap to view full listing detail
- Save / unsave listings (heart button)
- Post a listing form with validation
- New listings appear in the feed immediately
- Toast notifications
- Time-aware greeting (morning / afternoon / evening)
- Backend: full REST API with auth, listings CRUD, filtering, image uploads

---

## What to Build Next

1. **Auth screens** — Login and Register screens in the frontend
2. **Profile screen** — Edit name, bio, photo; view your posted listings
3. **Messaging** — In-app chat between poster and interested renters (suggest: Socket.io)
4. **Real image uploads** — Connect the form image picker to the `/api/listings` endpoint
5. **Map view** — Show listings on a map (suggest: Leaflet.js + OpenStreetMap, free)
6. **Push notifications** — Alert users when a listing matches their saved search
7. **Saved search alerts** — Backend cron job to match new listings against saved filters

---

## Deploying to Production

### Frontend
- Upload the `frontend/` folder to **Netlify** (free, drag and drop) or **Vercel**
- Update `API_BASE` in `app.js` to your live backend URL

### Backend
- Deploy to **Railway**, **Render**, or **Fly.io** (all have free tiers)
- Set your environment variables in the platform dashboard
- Use **MongoDB Atlas** for the database (free 512MB tier)
- For image uploads in production, replace Multer local storage with **AWS S3** or **Cloudinary**

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Listings not loading | Check browser console. If API error, the app falls back to mock data automatically |
| MongoDB connection error | Check your MONGODB_URI in .env. Make sure MongoDB is running locally |
| CORS error in browser | Make sure backend is running on port 5000 and `cors()` is enabled in server.js |
| Images not uploading | Make sure the `uploads/` folder exists in the backend directory |
| Port already in use | Change PORT in .env to 5001 or kill the process using that port |
