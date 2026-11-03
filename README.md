# MovieWrap

## One-command development

Make sure MongoDB is running locally on `mongodb://localhost:27017`.

First time only, from the project root:

```powershell
npm run install:all
```

Then every time you work on MovieWrap:

```powershell
npm run dev
```

That single command starts both the React/Vite frontend (`5173`) and Spring Boot backend (`8080`).

## Browsing and reviews

- Movies can be browsed without logging in.
- Existing reviews can be read without logging in.
- Login is required only when writing a review.
- Logged-in users can edit/delete their own reviews.

MongoDB database: `mongodb://localhost:27017/moviewrap`


## Latest upgrades
- Public browsing with authentication only for review actions.
- One-command development: `npm run dev`.
- Added `/movies/popular` and `/reviews/me` backend endpoints.
- Movie records support optional `releaseYear` and `posterUrl`.
- Dashboard now uses a dedicated owner-review endpoint.
- Added a Most Reviewed section and richer movie metadata.


## New MovieWrap features
- Public movie/review browsing; login required only to write and manage reviews.
- One-command development: `npm run dev` from the project root.
- Personal watchlist with add/remove and a dedicated Watchlist page.
- IMDb-style rating distribution on movie pages.
- Optional movie trailer, runtime, director and cast metadata.
- Dedicated `GET /reviews/{movieId}/distribution` endpoint.
- Authenticated `/users/me/watchlist` endpoints for watchlist persistence.
