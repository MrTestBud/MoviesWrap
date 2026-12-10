# 🎬 MovieWrap

> Discover, rate and review movies. A full-stack movie community built with React, Spring Boot and MongoDB.

### 🌐 [Live demo: moviewrap.vercel.app](https://moviewrap.vercel.app)

[![Live demo](https://img.shields.io/badge/Live%20demo-moviewrap.vercel.app-F5C518?style=for-the-badge&logo=vercel&logoColor=black)](https://moviewrap.vercel.app)
[![API docs](https://img.shields.io/badge/API%20docs-Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](https://moviewrap-api.onrender.com/swagger-ui.html)
[![CI](https://github.com/MrTestBud/MoviesWrap/actions/workflows/ci.yml/badge.svg)](https://github.com/MrTestBud/MoviesWrap/actions/workflows/ci.yml)

> The backend runs on a free plan that sleeps when idle, so the first visit can take up to a minute while it wakes up.

![Java](https://img.shields.io/badge/Java-17+-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white)

Anyone can browse the catalog and read reviews. Signed-in members write reviews, vote on helpful ones and keep a watchlist, and admins manage the movie catalog.

**Want to put it online for free?** Follow [DEPLOYMENT.md](DEPLOYMENT.md): MongoDB Atlas, Render and Vercel, about 30 minutes, no paid plan.

---

## 📸 Screenshots

**Home**: featured films, site stats, genre shortcuts and movie rails

![MovieWrap home page](docs/screenshots/home.png)

**Browse**: search by title, director or cast, filter by genre and rating, sort and paginate

![MovieWrap browse page](docs/screenshots/movies.png)

**Movie page**: details, cast, trailer, watchlist, reviews and rating breakdown

![MovieWrap movie details page](docs/screenshots/movie-details.png)

---

## ✨ Features

### Discover
- Home page with a rotating spotlight of the top-rated films, site stats, genre shortcuts and rails for *Top rated*, *Most reviewed* and *Newest releases*
- Browse page with search across titles, directors and cast; genre and minimum-rating filters; six sort orders; pagination. Filters live in the URL, so you can bookmark and share a search
- Movie pages with cast (click a name to search), runtime, director, rating breakdown, a trailer player and *More like this*
- Posters fall back to alternative sources, then to a styled placeholder, so the layout never breaks

### Reviews
- 1–5 star ratings with labels (*Awful* … *Masterpiece*) and a written review
- One review per member per movie; edit or delete your own at any time
- Vote reviews as **Helpful**; sort reviews by newest, oldest, highest, lowest or most helpful
- Average rating and review count update automatically
- Community feed of the latest reviews

### Watchlist
- Add or remove movies from any card or movie page, with instant feedback
- Watchlist page with sorting, total watch time and a **Pick for me** button

### Accounts
- Register with live password checks; you are signed in straight away
- JWT authentication, BCrypt password hashing and rate-limited login
- Expired sessions sign you out cleanly; signing in or out syncs across browser tabs
- Profile dashboard: reviews written, average rating given, helpful votes received, favourite genre, and a change-password form

### Admin
- Role-based access: only admins can add, edit or delete movies
- Movie form with validation, poster preview and genre suggestions
- Admins can remove any review; deleting a movie also removes its reviews and watchlist entries

### Production-ready
- All configuration through environment variables; secrets stay out of git
- Dockerfile tuned for 512 MB free instances, a Render Blueprint, Vercel and Netlify configs
- GitHub Actions CI: backend tests on Java 17 and 21 against a real MongoDB, plus a frontend typecheck and build
- A *Waking up the server…* banner when the free backend is starting
- Consistent JSON errors (`message`, `status`, field errors), `/health` endpoint, OpenAPI docs
- Lazy-loaded pages, responsive mobile layout, keyboard and screen-reader friendly dialogs, reduced-motion support

---

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, Axios, Lucide icons |
| Backend | Java 17+, Spring Boot 4.1 (Web MVC, Security, Data MongoDB, Validation), JJWT, springdoc-openapi, Lombok |
| Database | MongoDB |
| Hosting | MongoDB Atlas, Render (Docker), Vercel |

---

## 🚀 Run locally

### Prerequisites
- **Java 17+** and **Maven** (or use `backend/mvnw`)
- **Node.js 20.19+** (22 LTS recommended)
- **MongoDB** on `mongodb://localhost:27017`: install it, or run `npm run db:up` if you have Docker

### Start

```powershell
npm run install:all
npm run dev
```

`npm run dev` starts both servers:

- Frontend: <http://localhost:5173>
- Backend API: <http://localhost:8080> (Swagger UI at <http://localhost:8080/swagger-ui.html>)

On first start the backend creates the `moviewrap` database and adds 42 starter movies.

### Become an admin locally

Copy `backend/.env.example` to `backend/.env` and set:

```properties
ADMIN_USERNAME=your_username
ADMIN_PASSWORD=choose-a-password
```

Restart the backend. If that user already exists it is promoted to admin (log out and in again); otherwise it is created with that password.

### Upgrading from an older version: where is my data?

Earlier versions used a Spring Boot 3 property that Spring Boot 4 ignores, so all data was stored in MongoDB's default `test` database. The app now uses `moviewrap`. To bring your existing movies, reviews and accounts across (and fix broken poster links on the way), stop the backend and run:

```powershell
mongosh --nodb scripts/migrate-local-db.js
```

The script only reads from `test`. See the comments at the top of [`scripts/migrate-local-db.js`](scripts/migrate-local-db.js) for options.

### Useful scripts

| Command | What it does |
|---|---|
| `npm run dev` | Frontend and backend together |
| `npm run dev:frontend` / `npm run dev:backend` | One side only |
| `npm run build` | Typecheck and build the frontend into `frontend/dist` |
| `npm run test:backend` | Backend unit and integration tests (needs MongoDB running) |
| `npm run db:up` | Start MongoDB in Docker |
| `docker compose --profile full up --build` | Run MongoDB and the backend in Docker |

---

## 🔑 Who can do what

| Action | Guest | Member | Admin |
|---|:-:|:-:|:-:|
| Browse, search and filter movies | ✅ | ✅ | ✅ |
| Read reviews | ✅ | ✅ | ✅ |
| Write, edit and delete your own reviews | | ✅ | ✅ |
| Vote reviews helpful | | ✅ | ✅ |
| Watchlist and profile | | ✅ | ✅ |
| Add, edit and delete movies | | | ✅ |
| Delete anyone's review | | | ✅ |

---

## 🔌 API overview

Full interactive docs: `/swagger-ui.html`. Protected endpoints need the header `Authorization: Bearer <token>`.

```text
Auth
POST   /auth/register                 create an account, returns a token
POST   /auth/login                    returns a token

Movies (public reads)
GET    /movies/page?q=&genre=&minRating=&sort=&page=&size=
                                      search, filter, sort and paginate
GET    /movies                        all movies
GET    /movies/{id}
GET    /movies/{id}/similar
GET    /movies/popular                most reviewed
GET    /movies/genres
GET    /movies/batch?ids=a,b,c
POST   /movies                        admin
PUT    /movies/{id}                   admin
DELETE /movies/{id}                   admin (also removes its reviews)

Reviews
GET    /reviews/{movieId}?sort=newest|oldest|highest|lowest|helpful
GET    /reviews/{movieId}/distribution
GET    /reviews/recent?limit=
GET    /reviews/me                    member
POST   /reviews                       member
PUT    /reviews/{id}                  author
POST   /reviews/{id}/like             member, toggles a helpful vote
DELETE /reviews/{id}                  author or admin

Current user
GET    /users/me                      profile and stats
PUT    /users/me/password
GET    /users/me/watchlist
POST   /users/me/watchlist/{movieId}
DELETE /users/me/watchlist/{movieId}

Other
GET    /health                        health check
GET    /stats                         movie, review, member and genre counts
```

---

## 📁 Project structure

```text
MoviesWrap/
├── backend/                     Spring Boot API
│   ├── src/main/java/com/lakshya/moviewrap/
│   │   ├── config/              security, CORS, OpenAPI, startup seeding
│   │   ├── controller/          REST endpoints
│   │   ├── dto/                 request and response records
│   │   ├── exception/           JSON error handling
│   │   ├── filter/              JWT authentication filter
│   │   ├── model/               MongoDB documents
│   │   ├── repository/          Spring Data repositories
│   │   └── service/             business logic
│   ├── src/main/resources/seed/ starter movie catalog
│   ├── Dockerfile
│   └── .env.example
├── frontend/                    React app
│   ├── src/
│   │   ├── api/                 HTTP client and endpoint wrappers
│   │   ├── components/          UI, layout, movie, review, admin components
│   │   ├── context/             auth, watchlist and toast state
│   │   ├── pages/               one file per route
│   │   └── utils/
│   └── vercel.json
├── scripts/                     dev runner and data migration
├── docker-compose.yml
├── render.yaml                  Render Blueprint
└── DEPLOYMENT.md                free hosting guide
```

---

## 🗺️ Roadmap

- [x] Admin dashboard
- [x] Advanced search, filters and sorting
- [x] Helpful votes on reviews
- [x] User profiles
- [x] Richer movie metadata
- [x] Deployment setup and CI
- [x] Backend integration tests
- [ ] Frontend component tests
- [ ] Import movie details from a public movie database
- [ ] Poster image uploads

---

## 🎯 Why I built MovieWrap

MovieWrap started as a simple Spring Boot + MongoDB movie project and grew into a full-stack application. It helped me practise:

- REST API design and Spring Boot development
- MongoDB data modelling
- Authentication and role-based authorization with JWT
- React and TypeScript front-end development
- Front-end and back-end integration
- Testing, containerization and deployment

---

## 👨‍💻 Author

**Lakshya Agrawal**, B.Tech Computer Science Engineering

MovieWrap is a personal full-stack project for learning, experimentation and portfolio development.

Movie posters are loaded from TMDB and Wikipedia and remain the property of their respective owners.

## 📄 License

This is a personal learning and portfolio project. To let others reuse the code, add a license such as MIT.
