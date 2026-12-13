# Commonroom - Full-Stack Social Media Platform

A full-stack social media application built with **React** on the frontend and **Node.js / Express / MongoDB** on the backend, made as the final project of the Full-Stack Web Development diploma.

Users can register, publish posts with images, like and comment, browse a paginated feed, search people and posts, view and edit their own profile, and receive notifications about likes and comments.

```
social-media-api/       Express REST API + MongoDB
social-media-frontend/  React single-page app (Vite)
```

---

## Features

| Area | What is implemented |
| --- | --- |
| Authentication | Register, login, JWT issued on success, protected routes, logout with session cleanup, token persisted in localStorage and Redux |
| Posts | Create (with optional image), read one or many, edit, delete, pagination, filter by author, keyword search |
| Likes | Like / unlike with optimistic UI, like count, list of people who liked a post |
| Comments | Create, list with pagination, delete (comment author, post owner, or admin) |
| Profiles | Profile page with avatar, bio and post count, edit name / bio / avatar, list of a user's posts, conditional edit controls for the owner |
| Notifications | Created on like and on comment, unread badge in the header, mark one or all as read, click opens the related post |
| Search | Global search bar, users by name, posts by keyword, results page with navigation to profiles and posts |
| Theme | Dark (default) and light theme, persisted in localStorage |
| Responsive | Layout works from small phones to desktop, dashboard-style shell |

**Not included on purpose:** direct messaging (marked *Optional / Phase 2* in the brief) and account deletion.

## Tech stack

**Frontend:** React 19, Redux Toolkit, React Router DOM, Axios, Bootstrap utilities + custom CSS, Vite, Lucide icons.

**Backend:** Node.js, Express 5, MongoDB + Mongoose, JWT, bcrypt, Joi validation, Multer uploads, dotenv, jsend response format.

## Getting started

You need Node.js 22.12+ (or Node.js 24 LTS) and a MongoDB instance (local `mongodb://127.0.0.1:27017/social-media` or an Atlas connection string).

### 1. Backend

```bash
cd social-media-api
npm install
cp .env.example .env
```

Fill `.env`:

```
PORT=3080
CONNECTION_STRING=mongodb://127.0.0.1:27017/social-media
JWT_SECRET=any-long-random-string
```

Make sure an `uploads` folder exists in `social-media-api` (it is kept in git by `.gitkeep`), then:

```bash
npm run dev
```

For deployment, set `FRONTEND_URL` in the backend `.env` to the exact frontend origin(s), separated by commas. `http://localhost:5173` and `http://localhost:4173` are always allowed. If unset or blank, browser origins are unrestricted.

The API runs on `http://localhost:3080`. `GET /health` returns a small JSON payload when it is up.

### 2. Frontend

Open a second terminal at the project root.

```bash
cd social-media-frontend
npm install
cp .env.example .env
```

`.env` points at the API:

```
VITE_API_URL=http://localhost:3080
```

```bash
npm run dev
```

Open the printed URL (Vite defaults to `http://localhost:5173`).

### 3. Use it

Register two accounts in two browsers (or one normal and one private window) so you can see likes, comments and notifications arrive between them.

## API reference

All routes except `/health`, register and login need `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Create an account, returns a token |
| POST | `/auth/login` | Log in, returns a token |
| GET | `/auth/profile` | Current user |
| GET | `/posts` | Paginated feed, `?page&limit&q&author` |
| GET | `/posts/:id` | One post |
| POST | `/posts` | Create a post (multipart, optional `image`) |
| PUT | `/posts/:id` | Edit own post (admin: any post) |
| PUT | `/posts/:id/like` | Toggle like |
| DELETE | `/posts/:id` | Delete own post (admin: any post) with its comments and notifications |
| GET | `/comments/post/:postId` | Comments of a post, paginated |
| POST | `/comments/post/:postId` | Add a comment |
| DELETE | `/comments/:id` | Delete a comment (author, post owner, or admin) |
| GET | `/users` | List / search users, `?q&page&limit` |
| GET | `/users/:id` | One profile with post count |
| GET | `/users/:id/posts` | Posts of one user, paginated |
| PUT | `/users/profile` | Update own name, bio and avatar |
| GET | `/notifications` | Own notifications, paginated |
| GET | `/notifications/unread-count` | Unread badge count |
| PUT | `/notifications/:id/read` | Mark one as read |
| PUT | `/notifications/read-all` | Mark all as read |
| DELETE | `/notifications/:id` | Delete a notification |

Every response uses the jsend shape: `{ status: "success" | "error", data | message }`.

## Project structure

```
social-media-api/
  Controller/     request handlers (auth, post, comment, user, notification)
  Routes/         express routers, one per resource
  models/         mongoose schemas (User, Post, Comment, Notification)
  middlewares/    JWT auth, Joi validation
  validations/    Joi schemas
  utils/          multer storage configuration
  config/         database connection
  server.js       app entry point

social-media-frontend/
  src/api/        axios client and one module per resource
  src/components/ reusable UI (post card, comments, dialogs, dashboard shell...)
  src/pages/      feed, post detail, profile, search, notifications, auth
  src/features/   Redux slices
  src/routes/     router and protected-route wrapper
  src/store.js    Redux store
```

## Notes

- Login and registration each allow 20 requests per 15 minutes per IP; the API returns 429 after that. The default in-memory rate limit is per server instance. For a reverse proxy, configure Express trust proxy for the actual deployment before relying on per-client IPs.
- Public user lookups exclude email; the signed-in user can still see their email. Search matches names or post text literally, up to 60 characters.
- Uploads accept PNG, JPEG and WebP up to 5 MB, with server-generated filenames.

- Passwords are hashed with bcrypt (cost 12); the password field is never returned by the API.
- Role-based access: a user with `role: "admin"` can edit and delete any post and delete any comment. Registration cannot set a role; the field defaults to `user`.
- Images are stored on disk under `social-media-api/uploads` and served from `/uploads`. On a host with an ephemeral filesystem (free tiers) uploaded images do not survive a redeploy.
- The feed and comment lists are paginated server-side; the UI keeps a single source of truth in Redux and updates optimistically on like.
