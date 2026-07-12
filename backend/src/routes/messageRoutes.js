const express = require('express');
const { fetchHistory, createMessage } = require('../controllers/messageController');

const router = express.Router();

// GET /api/messages?limit=50&before=<ISO timestamp>
router.get('/', fetchHistory);

// POST /api/messages  { username, text }
router.post('/', createMessage);

module.exports = router;
