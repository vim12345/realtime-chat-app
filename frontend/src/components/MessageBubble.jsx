function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

const STATUS_LABEL = {
  sent: 'Sent',
  delivered: 'Delivered',
  read: 'Read',
};

export default function MessageBubble({ message, isOwn }) {
  return (
    <div style={{ ...styles.row, justifyContent: isOwn ? 'flex-end' : 'flex-start' }}>
      <div style={{ ...styles.bubble, background: isOwn ? 'var(--bubble-self)' : 'var(--bubble-other)' }}>
        {!isOwn && <div style={styles.username}>{message.username}</div>}
        <div style={styles.text}>{message.text}</div>
        <div style={styles.meta}>
          <span>{formatTime(message.createdAt)}</span>
          {isOwn && message.status && (
            <>
              <span style={styles.metaDivider}>·</span>
              <span>{STATUS_LABEL[message.status] || message.status}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  row: {
    display: 'flex',
    width: '100%',
  },
  bubble: {
    maxWidth: '70%',
    borderRadius: 'var(--radius-md)',
    padding: '10px 14px',
  },
  username: {
    fontFamily: 'var(--font-display)',
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--accent)',
    marginBottom: 3,
  },
  text: {
    fontSize: 14.5,
    lineHeight: 1.45,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
  meta: {
    marginTop: 5,
    fontFamily: 'var(--font-mono)',
    fontSize: 10.5,
    color: 'var(--text-muted)',
    display: 'flex',
    gap: 5,
  },
  metaDivider: {
    opacity: 0.6,
  },
};
