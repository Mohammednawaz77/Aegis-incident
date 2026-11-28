import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js';
import { randomUUID } from 'crypto';
import dotenv from 'dotenv';
import dns from 'dns';

dotenv.config();
dns.setServers(['8.8.8.8', '8.8.4.4']);

import { createIncidentSchema, createIncident } from './tools/createIncident';
import { listIncidentsSchema, listIncidents } from './tools/listIncidents';
import { getIncidentSchema, getIncident } from './tools/getIncident';
import { updateIncidentSchema, updateIncident } from './tools/updateIncident';
import { addIncidentNoteSchema, addIncidentNote } from './tools/addIncidentNote';

const PORT = parseInt(process.env.PORT || '3001', 10);

// ─── Session store for stateful Streamable HTTP ───────────────────────────────
const sessions = new Map<string, { server: McpServer; transport: StreamableHTTPServerTransport }>();

function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'aegis-volopay',
    version: '1.0.0',
  });
  const registerTool = server.tool.bind(server) as (
    name: string,
    description: string,
    schema: Record<string, unknown>,
    handler: (args: any) => Promise<any>
  ) => void;

  // ── create_incident ──────────────────────────────────────────────────────────
  registerTool(
    'create_incident',
    'Create a new engineering incident in the AEGIS system. Use this when a production issue is detected and needs to be tracked.',
    createIncidentSchema,
    async (args) => createIncident(args as any)
  );

  // ── list_incidents ───────────────────────────────────────────────────────────
  registerTool(
    'list_incidents',
    'List all incidents in AEGIS with optional filters by status, priority, or team.',
    listIncidentsSchema,
    async (args) => listIncidents(args as any)
  );

  // ── get_incident ─────────────────────────────────────────────────────────────
  registerTool(
    'get_incident',
    'Get full details of a specific incident including notes and activity history.',
    getIncidentSchema,
    async (args) => getIncident(args as any)
  );

  // ── update_incident ──────────────────────────────────────────────────────────
  registerTool(
    'update_incident',
    'Update an existing incident — change its status, priority, assigned team, or other fields.',
    updateIncidentSchema,
    async (args) => updateIncident(args as any)
  );

  // ── add_incident_note ────────────────────────────────────────────────────────
  registerTool(
    'add_incident_note',
    'Add an investigation note to an existing incident.',
    addIncidentNoteSchema,
    async (args) => addIncidentNote(args as any)
  );

  return server;
}

// ─── Express app ─────────────────────────────────────────────────────────────

const app = express();
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Accept, mcp-session-id, Authorization');
  res.header('Access-Control-Expose-Headers', 'mcp-session-id');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'AEGIS Volopay MCP Server',
    version: '1.0.0',
    transport: 'Streamable HTTP',
    endpoint: '/mcp',
    tools: ['create_incident', 'list_incidents', 'get_incident', 'update_incident', 'add_incident_note'],
  });
});

// ─── Streamable HTTP MCP endpoint ────────────────────────────────────────────

// POST /mcp  – new session initialization or message
app.post('/mcp', async (req, res) => {
  const sessionId = req.headers['mcp-session-id'] as string | undefined;

  // Existing session
  if (sessionId && sessions.has(sessionId)) {
    const { transport } = sessions.get(sessionId)!;
    await transport.handleRequest(req, res, req.body);
    return;
  }

  // New session – must be initialize request
  if (!isInitializeRequest(req.body)) {
    res.status(400).json({ error: 'Must send initialize request to start a new session' });
    return;
  }

  const newSessionId = randomUUID();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => newSessionId,
    onsessioninitialized: (sid) => {
      console.log(`[MCP] Session started: ${sid}`);
    },
  });

  transport.onclose = () => {
    sessions.delete(newSessionId);
    console.log(`[MCP] Session closed: ${newSessionId}`);
  };

  const server = createMcpServer();
  await server.connect(transport);
  sessions.set(newSessionId, { server, transport });

  await transport.handleRequest(req, res, req.body);
});

// GET /mcp  – SSE stream for server-sent notifications
app.get('/mcp', async (req, res) => {
  const sessionId = req.headers['mcp-session-id'] as string | undefined;
  if (!sessionId || !sessions.has(sessionId)) {
    res.status(400).json({ error: 'Invalid or missing session ID' });
    return;
  }
  const { transport } = sessions.get(sessionId)!;
  await transport.handleRequest(req, res);
});

// DELETE /mcp  – close session
app.delete('/mcp', async (req, res) => {
  const sessionId = req.headers['mcp-session-id'] as string | undefined;
  if (!sessionId || !sessions.has(sessionId)) {
    res.status(400).json({ error: 'Invalid or missing session ID' });
    return;
  }
  const { transport } = sessions.get(sessionId)!;
  await transport.handleRequest(req, res);
  sessions.delete(sessionId);
  res.status(200).json({ success: true });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🛡️  AEGIS Volopay MCP Server`);
  console.log(`   Transport : Streamable HTTP`);
  console.log(`   Port      : ${PORT}`);
  console.log(`   MCP URL   : http://localhost:${PORT}/mcp`);
  console.log(`   Health    : http://localhost:${PORT}/health`);
  console.log(`   Tools     : create_incident, list_incidents, get_incident, update_incident, add_incident_note\n`);
});

export default app;
