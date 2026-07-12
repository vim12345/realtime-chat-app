import { useCallback, useEffect, useRef, useState } from 'react';
import { socket } from '../services/socket';
import { fetchChatHistory } from '../services/api';

const TYPING_TIMEOUT_MS = 2000;

/**
 * Encapsulates all chat state: connection status, message history,
 * online users, and typing indicators. Keeps App.jsx / components
 * declarative and free of socket wiring details.
 */
export function useChat(username) {
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [connectionStatus, setConnectionStatus] = useState('connecting'); // connecting | connected | disconnected
  const [historyError, setHistoryError] = useState(null);
  const [sendError, setSendError] = useState(null);

  const typingTimeoutsRef = useRef(new Map());

  // --- Load chat history on mount (so refresh shows previous messages) ---
  useEffect(() => {
    let cancelled = false;
    fetchChatHistory({ limit: 100 })
      .then((history) => {
        if (!cancelled) setMessages(history);
      })
      .catch((err) => {
        if (!cancelled) setHistoryError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // --- Connect socket + wire event listeners ---
  useEffect(() => {
    if (!username) return undefined;

    socket.connect();

    function handleConnect() {
      setConnectionStatus('connected');
      socket.emit('user_join', username, (ack) => {
        if (!ack || !ack.success) {
          setSendError(ack?.error || 'Failed to join chat');
        }
      });
    }

    function handleDisconnect() {
      setConnectionStatus('disconnected');
    }

    function handleReceiveMessage(message) {
      setMessages((prev) => {
        // avoid duplicate if we already optimistically added it
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
    }

    function handleOnlineUsers(users) {
      setOnlineUsers(users);
    }

    function handleUserStatus() {
      // Reserved for toast/notification hooks; online list is the
      // source of truth and is already updated via handleOnlineUsers.
    }

    function handleTypingUpdate({ username: typingName, isTyping }) {
      setTypingUsers((prev) => {
        const next = new Set(prev);
        if (isTyping) next.add(typingName);
        else next.delete(typingName);
        return next;
      });
    }

    function handleMessageStatusUpdate({ id, status }) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    }

    function handleConnectError(err) {
      setConnectionStatus('disconnected');
      setSendError(`Connection error: ${err.message}`);
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('receive_message', handleReceiveMessage);
    socket.on('online_users', handleOnlineUsers);
    socket.on('user_status', handleUserStatus);
    socket.on('typing_update', handleTypingUpdate);
    socket.on('message_status_update', handleMessageStatusUpdate);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('receive_message', handleReceiveMessage);
      socket.off('online_users', handleOnlineUsers);
      socket.off('user_status', handleUserStatus);
      socket.off('typing_update', handleTypingUpdate);
      socket.off('message_status_update', handleMessageStatusUpdate);
      socket.disconnect();
    };
  }, [username]);

  // --- Mark newly received messages as read (simple "read receipt" demo) ---
  useEffect(() => {
    const unread = messages.filter((m) => m.username !== username && m.status !== 'read');
    unread.forEach((m) => socket.emit('message_read', { id: m.id }));
  }, [messages, username]);

  const sendMessage = useCallback(
    (text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setSendError(null);
      socket.emit('send_message', { text: trimmed }, (ack) => {
        if (!ack || !ack.success) {
          setSendError(ack?.error || 'Failed to send message. Please try again.');
        }
      });
    },
    []
  );

  const notifyTyping = useCallback(() => {
    socket.emit('typing_start');
    clearTimeout(typingTimeoutsRef.current.get('self'));
    const timeout = setTimeout(() => {
      socket.emit('typing_stop');
    }, TYPING_TIMEOUT_MS);
    typingTimeoutsRef.current.set('self', timeout);
  }, []);

  const stopTyping = useCallback(() => {
    clearTimeout(typingTimeoutsRef.current.get('self'));
    socket.emit('typing_stop');
  }, []);

  const othersTyping = Array.from(typingUsers).filter((u) => u !== username);

  return {
    messages,
    onlineUsers,
    typingUsers: othersTyping,
    connectionStatus,
    historyError,
    sendError,
    sendMessage,
    notifyTyping,
    stopTyping,
  };
}
