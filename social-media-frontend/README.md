# Commonroom | Social Media Platform

React frontend for the companion `social-media-api` project. It includes accounts, a paginated feed, likes and comments, profiles, search and notifications. Direct messaging is optional in the brief and is not included. There is no account deletion.

## Run on Windows

Use Node.js 22.12+ (or Node.js 24 LTS), npm and the MongoDB connection your backend already uses. Unzip the frontend next to your backend, not inside it. Open two VS Code terminals.

**Terminal 1: Backend** (skip install if the API is already set up):

```powershell
cd path\to\social-media-api
npm install
```

Make sure the backend `.env` contains `PORT=3080` plus the existing MongoDB connection string and JWT secret. From the backend directory, create the `uploads` folder if it is missing. An empty folder may not survive zipping the project.

```powershell
if (!(Test-Path uploads)) { mkdir uploads }
npm run dev
```

Check `http://localhost:3080/health`. If it does not load, fix the backend setup before opening the frontend.

**Terminal 2: Frontend**

```powershell
cd path\to\social-media-frontend
npm install
npm run dev
```

Open the local URL Vite prints, normally `http://localhost:5173`. Register a test account or sign in to an account on that backend. If the API runs on a different port, copy `.env.example` to `.env.local`, set `VITE_API_URL` to the API base URL, and restart Vite. The default is `http://localhost:3080`. Do not put MongoDB credentials or the JWT signing secret in the frontend environment file.

Run `npm run build` to create `dist/`; `npm run preview` previews the build locally. If you deploy it, configure the static host to serve `index.html` on client routes such as `/users/:id`.

## Where to look in a walkthrough

```text
src/
  api/                 Axios client plus endpoint files for each backend feature
  features/
    auth/              Login, registration and restored session state
    posts/             Feed, pagination metadata and changes to feed posts
    users/             The current profile being viewed
    notifications/     Unread badge state
  components/          Reusable UI with matching CSS (for example, PostCard.jsx / PostCard.css)
  pages/               Screen components and their CSS (for example, ProfilePage.jsx / ProfilePage.css)
  routes/              Route table and signed-in/signed-out guards
  main.jsx             React entry point: Redux Provider mounts App
  App.jsx              BrowserRouter, session restore and the app shell
  store.js             Combines slices and resets them on logout
  palette.css          Light/dark color variables, loaded first
  base.css             Shared defaults and UI helpers on top of Bootstrap 5.3
  App.css              Session loading and recovery layout
  theme.js             Light/dark preference
```

- **Authentication:** A successful login returns the JWT and user. Redux holds both; localStorage saves the JWT for reloads. On reload the app asks `/auth/profile` to restore the user. The Axios client adds `Authorization: Bearer …` to protected calls. A rejected session or manual logout clears the token and returns the app to sign-in.
- **Posting:** Axios unwraps the backend's `{ status, data }` response. Adding a post reloads the newest page. A like updates the count immediately, then the response confirms it or an error rolls it back. Posts can attach an image. Like and comment on another account's post to test notifications.
- **Editing:** The profile edit button appears only on your own profile. Avatar and post photo uploads use `FormData`, so the browser supplies the multipart boundary. The backend accepts PNG, JPEG and WebP images up to 5 MB. Post/comment actions still depend on the backend's permissions.
- **Search:** One search calls `/users` and `/posts` with `q`. In this backend, people match name only; posts match their text. Results link to the profile or the individual post.
- **Notifications:** The badge polls the unread-count endpoint every 15 seconds while the tab is visible, and also refreshes when you return to the window or mark a notification read. Use Refresh on the notifications page to reload the list. It does not use WebSockets.
- **Theme:** The app starts in dark mode. Use the sun/moon button to switch themes; your choice is saved locally and stays the same when you log out.
