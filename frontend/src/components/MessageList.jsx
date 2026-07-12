import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

export default function MessageList({ messages, username, historyError }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (historyError) {
    return (
      <div style={styles.emptyState}>
        <div style={styles.emptyTitle}>Couldn't load chat history</div>
        <div style={styles.emptyText}>{historyError}</div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div style={styles.emptyState}>
        <div style={styles.emptyTitle}>No messages yet</div>
        <div style={styles.emptyText}>Say something to start the conversation.</div>
      </div>
    );
  }

  return (
    <div style={styles.list}>
      {messages.map((m) => (
        <MessageBubble key={m.id} message={m} isOwn={m.username === username} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

const styles = {
  list: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  emptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-muted)',
    padding: 24,
    textAlign: 'center',
  },
  emptyTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 16,
    color: 'var(--text)',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 13,
  },
};
