const { v4: uuidv4 } = require('uuid');
const { insertMessage, updateMessageStatus, upsertUserLastSeen, getLastSeen } = require('../db');

// In-memory map of currently connected users: socket.id -> username
// (kept in memory since "online" is inherently a live/ephemeral concept;
// last-seen timestamps are persisted to SQLite so offline status survives restarts)
const onlineUsers = new Map();

function getOnlineUsernames() {
  return Array.from(new Set(onlineUsers.values()));
}

function registerChatSocket(io) {
  io.on('connection', (socket) => {
    console.log(`[socket] connected: ${socket.id}`);

    // --- User joins with a username (dummy auth) ---
    socket.on('user_join', (username, ack) => {
      try {
        if (!username || typeof username !== 'string' || !username.trim()) {
          if (typeof ack === 'function') ack({ success: false, error: 'Invalid username' });
          return;
        }
        const cleanName = username.trim();
        socket.data.username = cleanName;
        onlineUsers.set(socket.id, cleanName);

        // Notify everyone of updated online list
        io.emit('online_users', getOnlineUsernames());
        socket.broadcast.emit('user_status', { username: cleanName, status: 'online' });

        if (typeof ack === 'function') ack({ success: true });
      } catch (err) {
        console.error('[socket:user_join] error:', err);
        if (typeof ack === 'function') ack({ success: false, error: 'Server error' });
      }
    });

    // --- Send message ---
    socket.on('send_message', (payload, ack) => {
      try {
        const username = socket.data.username;
        const text = payload && typeof payload.text === 'string' ? payload.text.trim() : '';

        if (!username) {
          const error = 'You must join with a username before sending messages';
          if (typeof ack === 'function') ack({ success: false, error });
          return;
        }
        if (!text) {
          const error = 'Message text cannot be empty';
          if (typeof ack === 'function') ack({ success: false, error });
          return;
        }

        const message = insertMessage({
          id: uuidv4(),
          username,
          text,
          createdAt: new Date().toISOString(),
          status: 'delivered',
        });

        // Broadcast to all connected clients, including sender (keeps single
        // source of truth for rendering + ordering across tabs/devices)
        io.emit('receive_message', message);

        if (typeof ack === 'function') ack({ success: true, message });
      } catch (err) {
        console.error('[socket:send_message] error:', err);
        if (typeof ack === 'function') ack({ success: false, error: 'Failed to send message' });
      }
    });

    // --- Message read receipt ---
    socket.on('message_read', ({ id } = {}) => {
      try {
        if (!id) return;
        updateMessageStatus(id, 'read');
        io.emit('message_status_update', { id, status: 'read' });
      } catch (err) {
        console.error('[socket:message_read] error:', err);
      }
    });

    // --- Typing indicator ---
    socket.on('typing_start', () => {
      const username = socket.data.username;
      if (!username) return;
      socket.broadcast.emit('typing_update', { username, isTyping: true });
    });

    socket.on('typing_stop', () => {
      const username = socket.data.username;
      if (!username) return;
      socket.broadcast.emit('typing_update', { username, isTyping: false });
    });

    // --- Disconnect handling ---
    socket.on('disconnect', (reason) => {
      const username = socket.data.username;
      onlineUsers.delete(socket.id);
      console.log(`[socket] disconnected: ${socket.id} (${reason})`);

      if (username) {
        // Only mark offline if no other connection from same user remains
        const stillOnline = getOnlineUsernames().includes(username);
        if (!stillOnline) {
          const lastSeen = new Date().toISOString();
          upsertUserLastSeen(username, lastSeen);
          socket.broadcast.emit('user_status', { username, status: 'offline', lastSeen });
        }
        io.emit('online_users', getOnlineUsernames());
      }
    });

    socket.on('error', (err) => {
      console.error('[socket] error:', err);
    });
  });
}

module.exports = { registerChatSocket, getOnlineUsernames };
