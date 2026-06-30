# Todo Frontend

Expo frontend for the todo assignment app.

## Setup

```bash
cd frontend
npm install
npm run web
```

The app automatically uses `http://localhost:5000/api` on web. In Expo Go on a
phone, it reads the Expo development server host and calls the backend on the
same computer at port `5000`.

Only create `.env` if you need to override the backend URL, for example for a
deployed backend:

```text
EXPO_PUBLIC_API_URL=https://your-api.example.com/api
```

## Features

- Register and login
- Persist auth token
- View only the logged-in user's tasks
- Create tasks with title and description
- Edit tasks
- Mark tasks complete or incomplete
- Delete tasks
- Pull to refresh
- Logout
