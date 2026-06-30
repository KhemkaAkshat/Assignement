# Todo Backend

Express and MongoDB backend for the todo assignment app.

## Setup

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Update `.env` with your MongoDB connection string and JWT secret before running.

## API

### Health

`GET /api/health`

### Auth

`POST /api/auth/register`

```json
{
  "name": "Akshat",
  "email": "akshat@example.com",
  "password": "password123"
}
```

`POST /api/auth/login`

```json
{
  "email": "akshat@example.com",
  "password": "password123"
}
```

### Tasks

Send the JWT as:

```http
Authorization: Bearer <token>
```

`GET /api/tasks`

`POST /api/tasks`

```json
{
  "title": "Finish assignment",
  "description": "Complete backend first"
}
```

`PATCH /api/tasks/:id`

```json
{
  "title": "Finish assignment",
  "description": "Backend and frontend",
  "completed": true
}
```

`DELETE /api/tasks/:id`
