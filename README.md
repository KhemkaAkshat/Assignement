# Taskline

Taskline is a full-stack todo application built with an Expo frontend and an
Express/MongoDB backend. The same frontend runs on web and mobile through Expo,
and both clients use the same API so changes made from one device are reflected
on the other.

## Features

- Cross-platform frontend for web, Android, and iOS using Expo Router
- User registration and login with JWT authentication
- Persistent auth session using AsyncStorage
- User-specific task lists
- Create tasks with a title and optional description
- Edit existing tasks
- Mark tasks complete or incomplete
- Delete tasks
- Pull-to-refresh support
- Automatic task refresh every 5 seconds for simple web/mobile sync
- Shared backend API for both web and mobile clients
- MongoDB persistence with Mongoose models
- CORS configuration for local web development
- Health check endpoint for backend availability

## Tech Stack

- Frontend: Expo, React Native, Expo Router, React Native Web
- Backend: Node.js, Express, MongoDB, Mongoose
- Authentication: JWT, bcrypt password hashing
- Storage: MongoDB for app data, AsyncStorage for local auth state

## Project Structure

```text
.
├── backend/    Express API, auth, task routes, MongoDB models
├── frontend/   Expo app for web and mobile
└── README.md   Project overview
```

## Getting Started

### Backend

```bash
cd backend
npm install
npm run dev
```

Create or update `backend/.env` with your MongoDB connection string, JWT secret,
and optional port.

```text
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
FRONTEND_ORIGIN=http://localhost:8081
```

The API health check is available at:

```text
http://localhost:5000/api/health
```

### Frontend

```bash
cd frontend
npm install
npm run web
```

For mobile, run one of:

```bash
npm run android
npm run ios
```

The frontend reads the backend URL from environment variables. Use one shared
URL for both web and mobile when both clients should sync through the same API:

```text
EXPO_PUBLIC_API_URL=http://your-computer-ip:5000/api
```

You can also override only the web or native target:

```text
EXPO_PUBLIC_WEB_API_URL=http://localhost:5000/api
EXPO_PUBLIC_NATIVE_API_URL=http://your-computer-ip:5000/api
```

## How Web And Mobile Sync Works

Web and mobile clients both read and write tasks through the same backend API.
When a task is created, edited, completed, or deleted from one client, the
change is saved in MongoDB. Open task screens refresh automatically every 5
seconds, so another open client will pick up the latest task list without
requiring navigation.

For production-grade instant sync, this polling approach can be replaced or
extended with WebSockets, Server-Sent Events, or push notifications.

## API Summary

- `GET /api/health` checks backend status
- `POST /api/auth/register` creates a user account
- `POST /api/auth/login` signs in and returns a JWT
- `GET /api/tasks` lists the logged-in user's tasks
- `POST /api/tasks` creates a task
- `PATCH /api/tasks/:id` updates a task
- `DELETE /api/tasks/:id` deletes a task

Authenticated task routes require:

```http
Authorization: Bearer <token>
```
