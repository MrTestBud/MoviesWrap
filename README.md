# 🎬 MovieWrap

> A modern movie discovery and review platform inspired by IMDb, built with React, Spring Boot, and MongoDB.

MovieWrap lets users explore movies, browse community reviews, view ratings, maintain a personal watchlist, and write their own reviews after signing in.

![MovieWrap](https://img.shields.io/badge/MovieWrap-Movie%20Review%20Platform-F5C518?style=for-the-badge)
![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white)

---

## ✨ Features

### 🎞️ Movie Discovery
- IMDb-inspired dark cinematic interface
- Featured movie hero section
- Top Rated, Most Reviewed, and Recently Released sections
- Responsive movie collection grid
- Movie search and filtering
- Movie posters with fallback handling
- Release year, genre, rating, and review count
- Rich movie metadata including runtime, director, and cast
- Trailer support

### ⭐ Reviews & Ratings
- Read reviews without logging in
- Write reviews after authentication
- Edit and delete your own reviews
- Automatic movie average rating calculation
- Rating distribution from 5★ to 1★
- Review count and rating statistics

### ❤️ Watchlist
- Add movies to a personal watchlist
- Remove movies from the watchlist
- Dedicated watchlist page
- Watchlist data is stored per authenticated user

### 🔐 Authentication
- User registration and login
- JWT-based authentication
- BCrypt password hashing
- Public movie and review browsing
- Authentication required only for protected actions

### 🧩 Backend
- RESTful Spring Boot API
- MongoDB persistence
- Spring Data MongoDB
- Bean validation
- Spring Security
- JWT authentication
- Swagger / OpenAPI support
- Dedicated endpoints for popular movies and user reviews

---

## 🛠️ Tech Stack

### Frontend
- React
- TypeScript
- Vite
- CSS

### Backend
- Java 17
- Spring Boot
- Spring Web MVC
- Spring Data MongoDB
- Spring Security
- JWT
- Lombok
- Springdoc OpenAPI

### Database
- MongoDB

---

## 🚀 Run Locally

### Prerequisites

- Java 17+
- Node.js 18+
- npm
- MongoDB
- Git

MongoDB should be running locally at:

```text
mongodb://localhost:27017
```

MovieWrap uses the database:

```text
moviewrap
```

### First-time setup

```powershell
npm run install:all
```

### Start MovieWrap

```powershell
npm run dev
```

This starts both the frontend and backend.

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`

> MongoDB still needs to be running separately.

---

## 🔑 Authentication

| Action | Login Required |
|---|---|
| Browse movies | ❌ |
| Search movies | ❌ |
| Read reviews | ❌ |
| View ratings | ❌ |
| Add to watchlist | ✅ |
| Write a review | ✅ |
| Edit your review | ✅ |
| Delete your review | ✅ |

---

## 🔌 API Overview

```text
GET    /movies
GET    /movies/{id}
GET    /movies/popular
POST   /movies
PUT    /movies/{id}
DELETE /movies/{id}

GET    /reviews/{movieId}
POST   /reviews
PUT    /reviews/{id}
DELETE /reviews/{id}

GET    /reviews/me
GET    /reviews/{movieId}/distribution

GET    /users/me/watchlist
POST   /users/me/watchlist/{movieId}
DELETE /users/me/watchlist/{movieId}
```

---

## 📖 API Documentation

Swagger UI:

```text
http://localhost:8080/swagger-ui/index.html
```

---

## 🗺️ Roadmap

- [ ] Admin dashboard
- [ ] Advanced movie search and sorting
- [ ] Genre-specific discovery pages
- [ ] Review helpful/like system
- [ ] User profiles
- [ ] Better movie metadata
- [ ] Production deployment
- [ ] Automated CI/CD
- [ ] Automated frontend and backend tests

---

## 🎯 Why I Built MovieWrap

MovieWrap started as a simple Spring Boot + MongoDB movie project and evolved into a full-stack application.

The project helped me practice:

- REST API design
- Spring Boot backend development
- MongoDB data modeling
- Authentication and authorization
- JWT security
- React frontend development
- Frontend/backend integration
- Building real user workflows
- Full-stack project architecture

---

## 👨‍💻 Author

**Lakshya Agrawal**

B.Tech Computer Science Engineering

MovieWrap is a personal full-stack project created for learning, experimentation, and portfolio development.

---

📄 License
This project is currently intended as a personal learning and portfolio project.

If you plan to make the repository open-source for reuse, add an explicit license such as MIT.
