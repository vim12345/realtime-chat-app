require('dotenv').config();

const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const messageRoutes = require('./routes/messageRoutes');
const { registerChatSocket, getOnlineUsernames } = require('./sockets/chatSocket');

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

// Make io accessible inside REST controllers (req.app.get('io'))
app.set('io', io);

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', onlineUsers: getOnlineUsernames() });
});

// --- REST routes ---
app.use('/api/messages', messageRoutes);

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

// --- Global error handler ---
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[unhandled error]', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// --- Socket.io wiring ---
registerChatSocket(io);

server.listen(PORT, () => {
  console.log(`Chat backend listening on port ${PORT}`);
  console.log(`Allowed origins: ${CLIENT_ORIGIN.join(', ')}`);
});

// Basic process-level safety nets so the server logs and stays up
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
});
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err);
});
