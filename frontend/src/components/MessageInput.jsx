import { useState } from 'react';

export default function MessageInput({ onSend, onTyping, onStopTyping, disabled, sendError }) {
  const [text, setText] = useState('');

  function handleChange(e) {
    setText(e.target.value);
    if (e.target.value.trim()) onTyping();
    else onStopTyping();
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText('');
    onStopTyping();
  }

  return (
    <div style={styles.wrap}>
      {sendError && <div style={styles.error}>{sendError}</div>}
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          value={text}
          onChange={handleChange}
          onBlur={onStopTyping}
          placeholder={disabled ? 'Reconnecting…' : 'Type a message'}
          style={styles.input}
          disabled={disabled}
        />
        <button type="submit" style={styles.button} disabled={disabled || !text.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

const styles = {
  wrap: {
    borderTop: '1px solid var(--border)',
    background: 'var(--panel)',
    padding: '14px 20px',
  },
  error: {
    color: 'var(--danger)',
    fontSize: 12,
    marginBottom: 8,
    fontFamily: 'var(--font-mono)',
  },
  form: {
    display: 'flex',
    gap: 10,
  },
  input: {
    flex: 1,
    background: 'var(--panel-raised)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '11px 14px',
    color: 'var(--text)',
    fontSize: 14.5,
  },
  button: {
    background: 'var(--accent)',
    color: '#1a1206',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    padding: '11px 20px',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
  },
};
