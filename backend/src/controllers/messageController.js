const { v4: uuidv4 } = require('uuid');
const { insertMessage, getMessages } = require('../db');

/**
 * GET /api/messages
 * Query params: limit (default 50), before (ISO timestamp cursor, optional)
 */
function fetchHistory(req, res) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
    const before = req.query.before || null;
    const messages = getMessages({ limit, before });
    return res.status(200).json({ success: true, messages });
  } catch (err) {
    console.error('[fetchHistory] error:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch chat history' });
  }
}

/**
 * POST /api/messages
 * Body: { username, text }
 *
 * This REST endpoint exists to satisfy the "send message" API requirement
 * and to support non-socket clients (tests, curl, etc). The primary path
 * for real-time delivery is the Socket.io 'send_message' event; this
 * controller is also invoked by that socket handler so both paths share
 * one source of truth for persistence.
 */
function createMessage(req, res) {
  try {
    const { username, text } = req.body || {};
    if (!username || typeof username !== 'string' || !username.trim()) {
      return res.status(400).json({ success: false, error: 'username is required' });
    }
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ success: false, error: 'text is required' });
    }

    const message = insertMessage({
      id: uuidv4(),
      username: username.trim(),
      text: text.trim(),
      createdAt: new Date().toISOString(),
      status: 'sent',
    });

    // Broadcast to all connected clients if io is attached to the app
    const io = req.app.get('io');
    if (io) {
      io.emit('receive_message', message);
    }

    return res.status(201).json({ success: true, message });
  } catch (err) {
    console.error('[createMessage] error:', err);
    return res.status(500).json({ success: false, error: 'Failed to send message' });
  }
}

module.exports = { fetchHistory, createMessage };
