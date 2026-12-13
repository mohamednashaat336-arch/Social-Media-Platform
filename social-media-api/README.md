# Social Media Platform API

REST API for a social media platform built with Node.js, Express and MongoDB.
Users can register, publish posts with images, like and comment, search for people and posts, and receive notifications.

## Tech Stack

- Node.js + Express 5
- MongoDB + Mongoose
- JWT authentication + bcrypt password hashing
- Joi request validation
- Multer image uploads
- jsend response format

## Folder Structure

```
config/         database connection
Controller/     request handlers
middlewares/    auth and validation middlewares
models/         mongoose schemas
Routes/         express routers
utils/          multer upload configuration
validations/    joi schemas
uploads/        uploaded images
server.js       app entry point
```

## Getting Started

1. Install dependencies:

```
npm install
```

2. Create a `.env` file in the project root (copy `.env.example`):

```
PORT = 3080
CONNECTION_STRING = mongodb://127.0.0.1:27017/social-media
JWT_SECRET = your-long-random-secret
```

3. Run the server:

```
npm run dev
```

The API starts on `http://localhost:3080`. Health check: `GET /health`. The server does not start listening if the MongoDB connection fails.

Set `FRONTEND_URL` in the backend `.env` to one or more comma-separated frontend origins, for example `https://frontend.example.com,https://preview.example.com`. `http://localhost:5173` and `http://localhost:4173` are always allowed; if unset or blank, all origins are allowed. CORS controls browser access and does not replace authentication.

## API Endpoints

All routes except `/health`, register and login need the header `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Log in and get a token |
| GET | `/auth/profile` | Current user profile |

Login and registration each allow 20 requests per 15 minutes per IP. Extra requests return 429 with the usual jsend error. The default in-memory store is per API instance. Behind a reverse proxy, configure Express trust proxy to match the deployment before relying on per-client IPs.

### Posts

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/posts?page=1&limit=10&q=&author=` | Feed with pagination, search and author filter |
| GET | `/posts/:id` | Single post |
| POST | `/posts` | Create a post (multipart, field `image` optional) |
| PUT | `/posts/:id` | Edit your own post |
| PUT | `/posts/:id/like` | Like or unlike a post |
| DELETE | `/posts/:id` | Delete your own post |

Post text search trims `q`, caps it at 60 characters, and treats punctuation literally. Post images and avatars accept PNG, JPEG and WebP up to 5 MB, use server-generated filenames, and return 400 for disallowed MIME types or oversize files.

### Comments

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/comments/post/:postId` | Comments of a post |
| POST | `/comments/post/:postId` | Add a comment |
| DELETE | `/comments/:id` | Delete your comment or a comment on your post |

### Users

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/users?q=&page=1&limit=10` | Search users by name only (literal, trimmed, max 60 characters) |
| GET | `/users/:id` | Public profile with posts count |
| GET | `/users/:id/posts` | Posts of one user |
| PUT | `/users/profile` | Update your profile (multipart, field `avatar` optional) |

User list and detail responses expose only `_id`, `name`, `avatar`, `bio`, `role`, and `createdAt` for each user. The signed-in user can still get their own email from `/auth/profile`.

### Notifications

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/notifications` | Your notifications |
| GET | `/notifications/unread-count` | Number of unread notifications |
| PUT | `/notifications/:id/read` | Mark one notification as read |
| PUT | `/notifications/read-all` | Mark all as read |
| DELETE | `/notifications/:id` | Delete a notification |

## Pagination

List routes use `page=1` and `limit=10` by default. Only positive integers are accepted; invalid or negative inputs use the defaults, and `limit` is capped at 50. Pagination fields are unchanged.

## Responses

Every response uses the jsend format:

```json
{ "status": "success", "data": { } }
{ "status": "error", "message": "post not found" }
```
