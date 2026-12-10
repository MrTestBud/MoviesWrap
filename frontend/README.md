# MovieWrap frontend

React 19 + TypeScript + Vite + Tailwind CSS client for the MovieWrap API.
See the [root README](../README.md) for the full project and [DEPLOYMENT.md](../DEPLOYMENT.md) for hosting.

## Develop

```powershell
npm install
npm run dev        # frontend only, http://localhost:5173
npm run dev:all    # frontend + Spring Boot backend
```

During development the Vite server proxies `/api/*` to `http://localhost:8080/*`, so no CORS setup is needed.

## Build

```powershell
npm run typecheck
npm run build      # outputs dist/
npm run preview    # serve the production build on http://localhost:4173
```

## Configuration

| Variable | When | Example |
|---|---|---|
| `VITE_API_BASE_URL` | production builds | `https://moviewrap-api.onrender.com` |

Leave it empty locally. It is read at build time, so redeploy after changing it.
