# Real-Time Chat Application

A real-time chat app built with **React (Vite)** on the frontend and **Node.js + Express + Socket.io** on the backend, with **SQLite** for persistent message storage.

```
chat-app/
├── backend/     Express + Socket.io API server
├── frontend/    React (Vite) client
└── README.md    This file
```
---
## Live Demo

| Item | URL |
|---|---|
| GitHub repo | https://github.com/vim12345/realtime-chat-app |
| Live frontend | https://realtime-chat-app-pi-orcin.vercel.app |
| Live backend (API) | https://realtime-chat-app-pwu8.onrender.com |

> Note: the backend is on Render's free tier, which spins down after inactivity. The first request after idle time may take 30–50 seconds to respond while it wakes up — this is expected, not a bug.
---

## Features

**Core requirements**
- Send messages, delivered instantly to all connected clients via Socket.io.
- Chat history persists in SQLite and reloads on refresh (via REST `GET /api/messages`).
- Message timestamps on every bubble.
- REST APIs for sending a message and fetching chat history.
- Graceful handling of connect/disconnect, reconnection, and API/socket errors (surfaced in the UI, not just the console).

**Bonus features implemented**
- Username-based (dummy) login — no password, stored in `localStorage`, re-used on refresh.
- Typing indicator ("X is typing…").
- Online/offline user status, with last-seen persisted in SQLite.
- Message delivered/read status per message (sent → delivered → read).
- SQLite storage (via `better-sqlite3`) — file-based, zero external setup.

**Not included / left to you**
- Deployment of the backend to Render/Railway and a live URL.
- An Android APK build (this is a **React web app**, not React Native — see [Note on React Native](#note-on-react-native-vs-react-web) below).
- Pushing this to a GitHub repository.

These require accounts/CLI access (hosting provider, Android SDK/EAS, git remote) that aren't available in the environment this was built in. Setup steps for each are included below so you can do them in a few minutes.

---

## Prerequisites

- Node.js 18+ and npm
- No external database server needed — SQLite is a local file, created automatically.

---

## Backend setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev        # nodemon, auto-restarts on change
# or: npm start     # plain node
```

The server starts on `http://localhost:5000` (configurable). On first run it creates `backend/data/chat.db` automatically.

**Backend environment variables** (`backend/.env`):

| Variable        | Description                                             | Default                 |
|-----------------|-----------------------------------------------------------|--------------------------|
| `PORT`          | Port the Express/Socket.io server listens on             | `5000`                  |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS/Socket.io origins           | `http://localhost:5173` |
| `DB_PATH`       | Path to the SQLite file (created if missing)             | `./data/chat.db`        |

### REST API

| Method | Endpoint         | Body / Query                          | Description                     |
|--------|------------------|----------------------------------------|----------------------------------|
| GET    | `/api/messages`  | `?limit=50&before=<ISO timestamp>`    | Fetch chat history (paginated)  |
| POST   | `/api/messages`  | `{ "username": "...", "text": "..." }`| Send a message (also broadcasts over the socket) |
| GET    | `/api/health`    | —                                       | Health check + current online users |

### Socket.io events

| Event (client → server) | Payload                     | Purpose                          |
|--------------------------|------------------------------|------------------------------------|
| `user_join`              | `username`                  | Join the chat with a display name |
| `send_message`           | `{ text }`                  | Send a message                    |
| `typing_start` / `typing_stop` | —                      | Typing indicator                  |
| `message_read`           | `{ id }`                    | Mark a message as read            |

| Event (server → client)   | Payload                                | Purpose                        |
|-----------------------------|------------------------------------------|-----------------------------------|
| `receive_message`           | message object                         | New message broadcast             |
| `online_users`              | `string[]`                             | Current online usernames          |
| `user_status`                | `{ username, status, lastSeen? }`      | A user went online/offline        |
| `typing_update`              | `{ username, isTyping }`               | Someone started/stopped typing    |
| `message_status_update`      | `{ id, status }`                        | A message's status changed        |

---

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Enter any display name to "log in" (dummy auth — no password), and start chatting. Open a second browser tab (or window) with a different name to see real-time delivery, typing indicators, and online status update live.

**Frontend environment variables** (`frontend/.env`):

| Variable       | Description                          | Default                 |
|----------------|-----------------------------------------|--------------------------|
| `VITE_API_URL` | Base URL of the backend (REST + Socket.io) | `http://localhost:5000` |

To build a production bundle: `npm run build` (outputs to `frontend/dist`, deployable to any static host — Vercel, Netlify, GitHub Pages, or served by the Express backend itself).

---

## Design decisions

- **REST + Socket.io side by side, one source of truth.** Sending a message over the socket and over REST both go through the same persistence logic, so history fetched via REST always matches what was broadcast live. REST `POST /api/messages` exists to satisfy the "Send messages" API requirement and works standalone (e.g. via curl/Postman); the primary, low-latency path used by the UI is the Socket.io `send_message` event.
- **SQLite over Mongo/Postgres.** Chosen for zero-setup persistence appropriate for a take-home-sized project — no external DB server to install or credentials to manage, while still giving real durability across restarts. `better-sqlite3` is synchronous and fast enough for this scale; swapping to Postgres/Mongo later would only mean replacing `backend/src/db/index.js`.
- **Online users tracked in memory, last-seen persisted to disk.** "Online" is inherently a live concept tied to open socket connections, so it's kept in a `Map` in the socket layer rather than the database. Each user's last-seen timestamp is written to SQLite on disconnect so "offline" status survives a server restart.
- **Dummy auth via `localStorage`.** No backend user table/password flow, per the bonus spec ("username-based login (dummy authentication)"). The name typed at login is trusted as-is and sent to the server on `user_join`.
- **Optimistic UI kept minimal.** Rather than rendering a message locally before the server confirms it, the UI waits for the `receive_message` broadcast (which includes the sender). This keeps ordering and status consistent across tabs/devices without needing to reconcile a temporary client-side ID against the server one.
- **Styling.** Hand-rolled CSS variables (no UI framework) to keep the bundle small and the design intentional — a dark, "systems/log" aesthetic (monospace timestamps and statuses) that fits a real-time messaging tool, rather than a generic component-library look.

## Assumptions made

- A single global chat room (no DMs or multiple channels) — matches the brief, which describes one chat, not a multi-room system.
- Usernames are not unique-enforced; two people can pick the same name (acceptable for a dummy-auth demo). This would be the first thing to harden for production use.
- "Read" status is simplified: a message is marked read as soon as another connected client's UI has it in view (no scroll-into-viewport tracking) — this demonstrates the sent → delivered → read pipeline requested in the bonus section without over-engineering read-receipt precision.
- Chat history pagination (`limit`/`before`) is implemented on the backend for scalability, but the frontend currently loads the most recent 100 messages on mount rather than implementing infinite-scroll — sufficient for demoing the "view previous messages after refresh" requirement.
- No message editing/deleting, file/image attachments, or multi-room support — out of scope per the brief.

---

## Note on React Native vs React (web)

The brief lists React Native as preferred with React as an accepted alternative. This project uses **React (web, via Vite)** because it can be fully built, run, and verified end-to-end in the environment this was developed in. Building and signing an Android APK requires the Android SDK / Gradle / EAS Build, which need a real device or emulator and (for EAS) an Expo account — not available here.

If you need the mobile version, the fastest path is:

1. `npx create-expo-app chat-app-mobile` and port the components in `frontend/src/components` — they're plain React with inline styles, so most of the logic (the `useChat` hook, `services/socket.js`, `services/api.js`) can be reused almost as-is; only the JSX tags (`View`/`Text`/`TextInput`/`FlatList` instead of `div`/`span`/`input`) and styling need translating to React Native primitives.
2. Run it in Expo Go for development, or build with `eas build --platform android` for a distributable APK once you have an Expo account.

## Deploying the backend (Render example)

1. Push this repo to GitHub.
2. On Render: **New → Web Service**, connect the repo, set root directory to `backend`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add environment variables `PORT` (Render sets this for you), `CLIENT_ORIGIN` (your deployed frontend URL), `DB_PATH` (e.g. `./data/chat.db` — note: Render's free tier filesystem is ephemeral, so for durable storage beyond a demo, use a persistent disk add-on or switch to a hosted DB).
5. Once live, set `VITE_API_URL` in the frontend to the Render URL and redeploy the frontend (Vercel/Netlify work well for a Vite app).

## Submission checklist (for you to complete)

- [ ] Push this project to a GitHub repository.
- [ ] Deploy the backend (Render/Railway) and note the live URL in this README.
- [ ] Either build an APK (see React Native note above) or record a short screen capture of the web app running (two browser windows side-by-side showing real-time delivery is the clearest demo).
- [ ] Upload the APK/recording to Google Drive and share the link.
