# Secure P2P Chat — Client

The **frontend** of Secure P2P Chat: a temporary, real-time messaging web app where users connect via **6-digit codes**, accept or reject chat requests, and hold **multiple simultaneous conversations** — all without storing identity in `localStorage`.

This package is the **React single-page app** that talks to the [server](../server) over a REST API and a live WebSocket connection. Identity is held in an **HTTP-only cookie** set by the backend, so the UI never needs to manage tokens itself.

> This is one half of a monorepo. For the full system overview, architecture diagram, security model, and API/socket reference, see the [root README](../README.md).

---

## What it does

| Feature | Description |
|---------|-------------|
| **Anonymous sessions** | On first load the app calls `/api/init`; the server creates a unique 6-digit code and a session, returned via an HTTP-only cookie. |
| **Connect by code** | Enter another user's 6-digit code to send a connection request over the socket. |
| **Accept / reject** | Incoming requests appear in a real-time modal. Accept opens a chat; reject blocks that sender for 3 hours. |
| **Multi-chat** | Every accepted peer shows up in **Active Chats**; click a name to switch conversations. |
| **Real-time messaging** | Messages are delivered instantly via WebSockets and rendered live in the chat pane. |
| **Display names** | Rename yourself and connected peers see the update live. |
| **Responsive UI** | Adapts between desktop sidebar layout and a mobile-friendly accordion. |

---

## Tech & libraries

| Technology | Role |
|------------|------|
| **React 19** | UI components and application state |
| **Vite 6** | Dev server, build tooling, and `/api` proxy to the backend |
| **Tailwind CSS v4** (`@tailwindcss/vite`) | Gradient dark theme, glassmorphism layout |
| **TanStack React Query 5** | Session init (`/api/init`), connection list, and message-history fetching/caching |
| **Socket.io-client 4** | Real-time events (`withCredentials: true` so the auth cookie is sent on handshake) |
| **@vitejs/plugin-react** | React fast refresh and JSX transform |

### Project structure

```
client/
├── index.html              # App entry HTML
├── vite.config.js          # Vite config + /api proxy to localhost:5000
└── src/
    ├── main.jsx            # React root + React Query provider
    ├── App.jsx             # Main state, socket handlers, queries
    ├── index.css           # Tailwind + global styles
    ├── api/
    │   └── client.js       # fetch wrappers (credentials: include)
    ├── hooks/
    │   ├── useSocket.js     # Socket.io connection + event wiring
    │   └── useIsMobile.js   # Responsive breakpoint hook
    ├── components/          # Header, Sidebar, ChatPane, ConnectCard,
    │                        # ProfileCard, accordions, request modal…
    └── utils/
        └── mergeConnections.js
```

---

## How to run

### Prerequisites

- **Node.js 18+**
- The [backend server](../server) must be running on **http://localhost:5000** (Vite proxies `/api` and the socket connects to it).

### Recommended: run from the monorepo root

The easiest way is to start the API and the client together from the repository root, which also waits for the API to be healthy before launching the frontend:

```powershell
cd C:\Programming\Chat
npm install
npm run dev
```

Then open **http://localhost:5173**.

### Run the client on its own

If the backend is already running, you can develop the client in isolation:

```powershell
cd C:\Programming\Chat\client
npm install
npm run dev
```

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite dev server on **http://localhost:5173** |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build locally |

> **Note:** Always open **http://localhost:5173**, not port 5000 — the API has no frontend of its own. The dev server proxies all `/api/*` calls to the backend, so no extra configuration is needed during development.
