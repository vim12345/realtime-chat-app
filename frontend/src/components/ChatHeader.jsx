export default function ChatHeader({ username, connectionStatus, onlineUsers, onLogout }) {
  const statusMeta = {
    connected: { color: 'var(--success)', label: 'Connected' },
    connecting: { color: 'var(--text-muted)', label: 'Connecting…' },
    disconnected: { color: 'var(--danger)', label: 'Reconnecting…' },
  }[connectionStatus];

  return (
    <header style={styles.header}>
      <div>
        <div style={styles.title}>Real-Time Chat</div>
        <div style={styles.statusRow}>
          <span style={{ ...styles.dot, background: statusMeta.color }} />
          <span style={styles.statusText}>{statusMeta.label}</span>
          <span style={styles.divider}>·</span>
          <span style={styles.statusText}>
            {onlineUsers.length} online{onlineUsers.length ? `: ${onlineUsers.join(', ')}` : ''}
          </span>
        </div>
      </div>
      <div style={styles.right}>
        <span style={styles.you}>{username}</span>
        <button style={styles.logout} onClick={onLogout}>
          Switch user
        </button>
      </div>
    </header>
  );
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    borderBottom: '1px solid var(--border)',
    background: 'var(--panel)',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
    fontSize: 17,
  },
  statusRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: '50%',
    display: 'inline-block',
  },
  statusText: {
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  divider: {
    color: 'var(--border)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  you: {
    fontSize: 13,
    color: 'var(--text-muted)',
  },
  logout: {
    background: 'transparent',
    border: '1px solid var(--border)',
    color: 'var(--text-muted)',
    borderRadius: 'var(--radius-sm)',
    padding: '6px 10px',
    fontSize: 12,
    cursor: 'pointer',
  },
};
