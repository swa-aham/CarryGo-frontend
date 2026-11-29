# CarryGo frontend

Independent React + TypeScript frontend for the CarryGo Spring Boot API. It uses the backend API as the source of truth and does not require frontend files inside the backend project.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- CarryGo backend running locally at `http://localhost:8080` (or configure another URL)

## Run locally

From this directory:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Vite runs at `http://127.0.0.1:5174` (5173 is reserved by the older backend-folder frontend). In development, an empty `VITE_API_BASE_URL` uses Vite's `/api` proxy to `http://localhost:8080`; the proxy removes the browser `Origin` header because this is a same-origin browser request forwarded server-to-server. To connect directly to another backend, set `VITE_API_BASE_URL` to its origin without `/api` and allow the frontend's origin in the backend's `CORS_ALLOWED_ORIGINS`.

Start the backend separately from `carrygo-backend/` using its Maven wrapper and its own environment configuration:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend must be configured with its PostgreSQL connection and JWT settings. Cloudinary is only needed for package image uploads; the rest of the application can be used without Cloudinary credentials. The Vite development proxy forwards API calls to the backend, so browser CORS configuration is not needed locally.

## Validation and production build

```powershell
npx tsc -b --pretty false
$env:VITE_API_BASE_URL='https://<render-service>.onrender.com'
npm run build
npm run lint
npm run preview
```

Production builds require `VITE_API_BASE_URL`; an unset value causes the build to fail instead of silently pointing at localhost. For example:

```powershell
$env:VITE_API_BASE_URL='https://<render-service>.onrender.com'
npm run build
```

## Production deployment (Vercel + Render + Neon)

1. Deploy the backend separately to Render following the backend project's deployment instructions. Configure Neon credentials, a fresh `JWT_SECRET`, the exact Vercel origin in `CORS_ALLOWED_ORIGINS`, and optional Cloudinary credentials as Render environment variables.
2. Import this standalone frontend into Vercel. Set the project root to `carrygo-frontend`, build command to `npm run build`, and output directory to `dist`.
3. In Vercel Project Settings → Environment Variables, set `VITE_API_BASE_URL` to the Render service origin, such as `https://<render-service>.onrender.com` (no `/api`, no trailing slash) for Production and any Preview environments that should use the API.
4. Add the exact Vercel site origin to Render's `CORS_ALLOWED_ORIGINS`, then deploy the backend and frontend when ready. The checked-in `vercel.json` supports React Router direct navigation and refreshes.
5. In production, the frontend talks directly to Render; the Vite localhost proxy is development-only. Never put database credentials, JWT signing secrets, or Cloudinary API secrets in `VITE_*` variables.

## Main API workflows

1. Register at `/register` as a sender, traveler, or both, then sign in at `/login`.
2. Browse live requests at `/packages` or trips at `/trips`; route and date filters use the backend's supported query parameters.
3. Create a trip from the dashboard or `/trips/new`, or create a package request from `/packages/new`.
4. Open a package, choose one of its matching trips, and submit an offer. The package owner can review and accept or reject it under **Received offers**.
5. After an offer is accepted, follow the delivery under **Deliveries**. The traveler advances pickup and transit; the sender confirms delivery. Participants can review after completion.
6. Package owners can upload JPEG, PNG, or WebP images (5 MB maximum per image; five images maximum) from the package detail page. Image upload requires Cloudinary to be configured by the backend.

The API base URL can be changed per environment by setting `VITE_API_BASE_URL` before starting or building the frontend. Configure it for the deployed backend when creating a production build. Never place backend credentials or JWT signing secrets in frontend environment variables.
