# Deploying MovieWrap for free

MovieWrap has three parts, and each one has a free host:

| Part | Host | Free plan |
|---|---|---|
| Database (MongoDB) | [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) | Free cluster, 512 MB storage, no expiry |
| Backend (Spring Boot API) | [Render](https://render.com) | Free web service: 512 MB RAM, 750 instance hours a month, **sleeps after 15 minutes without traffic** |
| Frontend (React app) | [Vercel](https://vercel.com) | Hobby plan for personal, non-commercial projects |

The result looks like this:

```text
Browser ──► https://moviewrap.vercel.app        (Vercel: static React build)
   │
   └──────► https://moviewrap-api.onrender.com  (Render: Docker container running Spring Boot)
                    │
                    └──► MongoDB Atlas cluster, database "moviewrap"
```

Total time: about 30 minutes. Do the steps in order, because each one needs a URL from the one before.

---

## 0. Push the code to GitHub

Render and Vercel deploy straight from your GitHub repository, so commit and push everything first:

```powershell
git add -A
git commit -m "Prepare MovieWrap for deployment"
git push
```

Never commit `backend/.env` or `frontend/.env`: they are git-ignored on purpose.

---

## 1. Database: MongoDB Atlas

1. Create an account at <https://www.mongodb.com/cloud/atlas/register>.
2. **Create a cluster** and choose **Free**. Pick a cloud region close to the Render region you will use (for example AWS `us-west-2` (Oregon) for Render `oregon`, or AWS `ap-southeast-1` (Singapore) for Render `singapore`).
3. **Database Access → Add New Database User**
   - Authentication: password. Click **Autogenerate Secure Password** and save it somewhere safe.
   - Role: **Read and write to any database**.
4. **Network Access → Add IP Address → Allow Access from Anywhere** (`0.0.0.0/0`).
   Render's free plan has no fixed outgoing IP address, so the database is protected by the user's password instead. Use a long generated password.
5. **Database → Connect → Drivers** and copy the connection string. It looks like:

   ```text
   mongodb+srv://moviewrap:<db_password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
   ```

6. Edit it:
   - replace `<db_password>` with the password from step 3 (if it contains `@ : / ? # [ ] %`, [URL-encode](https://www.urlencoder.org/) those characters);
   - **add the database name `moviewrap` right after `.net/`**:

   ```text
   mongodb+srv://moviewrap:YOUR_PASSWORD@cluster0.abcde.mongodb.net/moviewrap?retryWrites=true&w=majority&appName=Cluster0
   ```

   Without `/moviewrap` your data ends up in a database called `test`.

This final string is your **`MONGODB_URI`**.

You don't need to create collections. On first start the backend creates the indexes and inserts 42 starter movies.

**Optional: upload the movies, reviews and users from your local database instead.** Run this from the repository root (it needs [mongosh](https://www.mongodb.com/try/download/shell)). It only reads your local data and refuses to run if the Atlas database already has data:

```powershell
$env:TARGET_URI = "<your MONGODB_URI>"
mongosh --nodb scripts/migrate-local-db.js
Remove-Item Env:TARGET_URI
```

---

## 2. Backend: Render

The repository has a [`render.yaml`](render.yaml) Blueprint that describes the service, so Render can set most of it up for you.

1. Sign up at <https://render.com> with your GitHub account.
2. **New → Blueprint**, then pick the MovieWrap repository. Render reads `render.yaml` and shows a service called `moviewrap-api`.
3. Fill in the values it asks for:

   | Variable | Value |
   |---|---|
   | `MONGODB_URI` | the Atlas string from step 1 |
   | `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` for now; you change it in step 4 |
   | `ADMIN_USERNAME` | the username you want to log in with as admin, e.g. `admin` |
   | `ADMIN_PASSWORD` | a strong password (6+ characters) for that admin |

   `JWT_SECRET` is generated automatically, and `SEED_DATA` is already `true`.
4. Click **Apply**. The first Docker build takes about 5–10 minutes.
5. When it shows **Live**, open `https://<your-service>.onrender.com/health`. You should see `{"status":"UP"}`.
   Interactive API docs are at `https://<your-service>.onrender.com/swagger-ui.html`.

Copy the service URL (e.g. `https://moviewrap-api.onrender.com`): it is your **backend URL**.

> **Region.** `render.yaml` uses `oregon`. To use another region (`ohio`, `virginia`, `frankfurt`, `singapore`), change it in the file before creating the Blueprint, ideally to match your Atlas region.

<details>
<summary>Without the Blueprint (manual setup)</summary>

**New → Web Service** → pick the repository, then:

- Language: **Docker**
- Root Directory: `backend`
- Dockerfile path: `./Dockerfile`
- Instance type: **Free**
- Health Check Path: `/health`
- Environment variables: `MONGODB_URI`, `JWT_SECRET` (any random string of 32+ characters), `CORS_ALLOWED_ORIGINS`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`

</details>

---

## 3. Frontend: Vercel

1. Sign up at <https://vercel.com> with your GitHub account.
2. **Add New → Project**, then import the MovieWrap repository.
3. Settings:
   - **Root Directory:** `frontend` (click *Edit* next to it)
   - Framework preset: **Vite** (detected automatically)
   - **Environment Variables:** `VITE_API_BASE_URL` = your backend URL, with no trailing slash, e.g. `https://moviewrap-api.onrender.com`
4. Click **Deploy**. When it finishes, copy the site URL (e.g. `https://moviewrap.vercel.app`).

[`frontend/vercel.json`](frontend/vercel.json) already makes page refreshes on routes like `/movies/123` work.

`VITE_API_BASE_URL` is built into the JavaScript at build time. If you change it later, go to **Deployments → ⋯ → Redeploy**.

---

## 4. Connect the frontend to the backend (CORS)

The backend only answers browsers coming from origins you allow.

1. In Render, open `moviewrap-api` → **Environment**.
2. Set `CORS_ALLOWED_ORIGINS` to your Vercel URL, exactly as the browser shows it:

   ```text
   https://moviewrap.vercel.app
   ```

   You can list several, separated by commas, and use wildcards for Vercel preview deployments:
   `https://moviewrap.vercel.app,https://moviewrap-*.vercel.app,http://localhost:5173`
3. Save. Render restarts the service.

---

## 5. Try it

1. Open your Vercel URL. If the backend was asleep you will see **"Waking up the server…"** for up to a minute: this is normal on the free plan.
2. Log in with `ADMIN_USERNAME` and `ADMIN_PASSWORD`. Your user menu now has **Manage movies**, where you can add, edit and delete movies.
3. Register a normal account in a private window, then add a review and a watchlist item.

From now on every `git push` to `main` redeploys automatically: Render rebuilds the backend when `backend/` changes, and Vercel rebuilds the frontend. GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs the backend tests and the frontend build on every push and pull request.

---

## Optional extras

### Keep the backend awake

A sleeping free Render service takes about a minute to answer the first request. [`.github/workflows/keep-warm.yml`](.github/workflows/keep-warm.yml) pings `/health` every 10 minutes so it stays awake.

To turn it on: GitHub repository → **Settings → Secrets and variables → Actions → Variables → New repository variable**, name `BACKEND_URL`, value your backend URL.

- One service awake all month uses about 744 of the 750 free hours. Don't do this for a second free Render service in the same workspace.
- GitHub may delay scheduled runs, and it pauses them after 60 days without commits.
- A free uptime monitor (for example UptimeRobot) pointed at `/health` does the same job.

### Custom domain

Vercel: **Project → Settings → Domains**. Add the new domain to `CORS_ALLOWED_ORIGINS` on Render.

### Other free hosts for the frontend

The frontend is a static build, so any static host works:

- **Netlify:** base directory `frontend`, build command `npm run build`, publish directory `frontend/dist`, environment variable `VITE_API_BASE_URL`.
- **Cloudflare Pages:** root directory `frontend`, build command `npm run build`, output directory `dist`, same variable.

[`frontend/public/_redirects`](frontend/public/_redirects) already handles page refreshes on both.

### Other hosts for the backend

[`backend/Dockerfile`](backend/Dockerfile) works on any Docker host. Set the same environment variables there. The app listens on `$PORT` (default `8080`) and exposes `/health` for health checks.

---

## Environment variables

### Backend

| Variable | Required in production | Default | Purpose |
|---|---|---|---|
| `MONGODB_URI` | yes | `mongodb://localhost:27017/moviewrap` | MongoDB connection string, including the database name |
| `JWT_SECRET` | yes | development value (logs a warning) | Signs login tokens; 32+ characters |
| `CORS_ALLOWED_ORIGINS` | yes | `http://localhost:5173,…` | Comma-separated frontend origins; `*` wildcards allowed |
| `ADMIN_USERNAME` | recommended | – | Promoted to admin on startup, or created if missing |
| `ADMIN_PASSWORD` | to create the admin | – | Password used only when the admin account is created |
| `JWT_EXPIRATION_HOURS` | no | `72` | How long a login lasts |
| `SEED_DATA` | no | `true` | Insert the 42 starter movies when the movies collection is empty |
| `PORT` | no | `8080` | Set automatically by Render |

### Frontend

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` (Vite dev proxy) | Backend URL in production, no trailing slash |

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Browser console shows a **CORS error** | `CORS_ALLOWED_ORIGINS` on Render must contain the exact site origin (`https://…vercel.app`, no path). Save and wait for the restart. |
| Site says it **can't reach the server** | Check that `VITE_API_BASE_URL` is set on Vercel and that you redeployed after setting it. Open `<backend>/health` directly. |
| First request takes ~1 minute | The free Render service was asleep. See *Keep the backend awake*. |
| Render logs show `Timed out … waiting for a server` | Atlas **Network Access** must allow `0.0.0.0/0`; check the user and password in `MONGODB_URI`. |
| Data is in a database called `test` | `MONGODB_URI` is missing `/moviewrap` before the `?`. |
| Admin menu missing | `ADMIN_USERNAME` must match your username. It is applied on startup, so restart the service after changing it, then log out and in again. |
| Everyone was logged out after a deploy | `JWT_SECRET` changed. Keep it fixed once set. |
