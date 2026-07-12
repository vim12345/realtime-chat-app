export default function TypingIndicator({ typingUsers }) {
  if (!typingUsers || typingUsers.length === 0) {
    return <div style={styles.placeholder} />;
  }

  const label =
    typingUsers.length === 1
      ? `${typingUsers[0]} is typing…`
      : `${typingUsers.join(', ')} are typing…`;

  return (
    <div style={styles.wrap}>
      <span style={styles.dots}>
        <span style={{ ...styles.dot, animationDelay: '0ms' }} />
        <span style={{ ...styles.dot, animationDelay: '150ms' }} />
        <span style={{ ...styles.dot, animationDelay: '300ms' }} />
      </span>
      {label}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-3px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  wrap: {
    height: 22,
    padding: '0 20px',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  placeholder: {
    height: 22,
  },
  dots: {
    display: 'inline-flex',
    gap: 3,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: '50%',
    background: 'var(--accent)',
    display: 'inline-block',
    animation: 'bounce 1.2s infinite ease-in-out',
  },
};
