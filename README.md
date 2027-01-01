# MERN Task Manager

A simple, full-stack task manager for creating and organizing everyday work. The React interface communicates with an Express REST API, which stores tasks in MongoDB.

## Features

- Create tasks with a required title, optional description, and priority.
- View all tasks, with the newest tasks shown first.
- Edit task details.
- Delete tasks with a confirmation prompt.
- Mark tasks as Pending or Completed.
- Filter the list by All, Pending, or Completed.
- See loading, success, and error feedback.

## Technologies

- **MongoDB** — task data storage
- **Express.js** — REST API
- **React.js** — frontend UI
- **Node.js** — backend runtime
- **Vite** — frontend development server and build tool
- **CSS** — responsive interface styling
- **Mongoose** — MongoDB object modeling

## Project structure

```text
.
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── package.json
│   ├── server.js
│   ├── models/
│   │   └── Task.js
│   └── routes/
│       └── taskRoutes.js
└── README.md
```

Local environment files, installed dependencies, and generated build output are not shown.

## Application architecture

1. The React app, served by Vite during development, sends JSON requests using the browser's Fetch API.
2. Express receives those requests under `/api/tasks`. CORS is configured for the Vite development origin, `http://localhost:5173`.
3. The task routes use the Mongoose `Task` model to read or update MongoDB.
4. The API returns task data to the React app, which updates the list and displays feedback.

The frontend API base URL is read from `VITE_API_BASE_URL`. It defaults to `http://localhost:5000/api`, matching the local backend configuration.

## Windows setup

You will need Node.js with npm and access to a MongoDB instance, either local or hosted. Start or provision MongoDB before starting the API.

### 1. Configure the backend

Open PowerShell and install the server dependencies:

```powershell
Set-Location "C:\Users\adity\Desktop\Frigga Labs\server"
npm install
```

Create `server\.env` if it does not already exist. Keep any existing valid settings; otherwise, use these keys and replace the MongoDB placeholder with your own connection string:

```dotenv
PORT=5000
MONGO_URI=<your MongoDB connection string>
```

`MONGO_URI` is required. `PORT` is optional and defaults to `5000`. Keep real connection strings out of source control; the server's `.gitignore` excludes `.env`.

### 2. Configure and install the frontend

In another PowerShell window:

```powershell
Set-Location "C:\Users\adity\Desktop\Frigga Labs\client"
npm install
```

The checked-in `client\.env.example` documents the local API URL. The app already uses that URL by default; if you need to override it locally, create `client\.env.local` with:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

Vite loads this variable when it starts. Restart Vite after changing it. Do not put database credentials in frontend environment files.

### 3. Run the application

In the first PowerShell window, start the backend:

```powershell
Set-Location "C:\Users\adity\Desktop\Frigga Labs\server"
npm start
```

In the second window, start the frontend:

```powershell
Set-Location "C:\Users\adity\Desktop\Frigga Labs\client"
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`). The backend listens on port `5000` by default and connects to MongoDB before accepting requests.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/tasks` | List all tasks, newest first |
| `POST` | `/api/tasks` | Create a task |
| `PUT` | `/api/tasks/:id` | Update a task's title, description, priority, or status |
| `DELETE` | `/api/tasks/:id` | Delete a task |

Task priorities are `Low`, `Medium`, or `High`. Task statuses are `Pending` or `Completed`. A new task defaults to `Medium` priority and `Pending` status.

## Verification

- **Frontend production build:** Passed with `npm run build`.
- **Frontend lint:** Passed with `npm run lint`.
- **Manual CRUD verification:** Passed. I independently verified the application and its task creation, viewing, editing, deletion, status changes, and filtering.

## Known limitations

- The application has no authentication or per-user task separation.
- Tasks do not currently support due dates, search, or pagination.
- The backend only allows the CORS origin `http://localhost:5173`; a different frontend origin requires a backend configuration change.
- The existing backend update handler does not clear a description when it is submitted as an empty string.
- There is no automated frontend test suite configured; build and lint checks are available.

## How I Used CodeZero

CodeZero helped me inspect the existing project, implement the React frontend, configure the API environment, and fix lint warnings. I independently verified the application and its CRUD functionality.
