# AEGIS – Volopay Assignment Edition

Standalone Incident Intelligence Platform MVP built with React, Tailwind CSS, Node.js, Express, MongoDB Atlas, and a TypeScript MCP Server using **Streamable HTTP** (`/mcp`).

## Architecture

- **Frontend (`frontend/`)**: React + Vite + Tailwind CSS
- **Backend (`backend/`)**: Node.js + Express + Mongoose + Zod + Helmet + Rate Limiting + API Key Auth
- **MCP Server (`mcp-server/`)**: TypeScript `@modelcontextprotocol/sdk` using `StreamableHTTPServerTransport` at `/mcp` (`POST`, `GET`, `DELETE`)

## MCP Tools

- `create_incident`
- `list_incidents`
- `get_incident`
- `update_incident`
- `add_incident_note`

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env   # Add your MONGODB_URI and API_SECRET_KEY
npm install
npm run seed           # Seeds 10 synthetic incidents
npm run dev            # Runs on http://localhost:4000
```

### 2. MCP Server
```bash
cd mcp-server
npm install
npm run dev            # Runs Streamable HTTP on http://localhost:3001/mcp
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev            # Runs on http://localhost:5173
```

## Remote Deployment

1. **Database**: MongoDB Atlas (whitelist deployment IPs or `0.0.0.0/0`).
2. **Backend**: Deploy `backend/` to Render / Railway / Fly.io with `MONGODB_URI`, `API_SECRET_KEY`, `CORS_ORIGINS`, `NODE_ENV=production`.
3. **MCP Server**: Deploy `mcp-server/` to Render / Railway / Fly.io with `BACKEND_URL` and `API_SECRET_KEY`. Connect Claude to `https://<your-mcp-domain>/mcp`.
4. **Frontend**: Deploy `frontend/` to Vercel / Netlify with `VITE_API_URL` and `VITE_API_KEY`.
