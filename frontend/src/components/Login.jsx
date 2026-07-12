import { useState } from 'react';

const STORAGE_KEY = 'chat_username';

export default function Login({ onLogin }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a name to continue');
      return;
    }
    if (trimmed.length > 24) {
      setError('Keep it under 24 characters');
      return;
    }
    localStorage.setItem(STORAGE_KEY, trimmed);
    onLogin(trimmed);
  }

  return (
    <div style={styles.wrap}>
      <div style={styles.card}>
        <div style={styles.eyebrow}>REAL-TIME CHAT</div>
        <h1 style={styles.title}>Who's joining?</h1>
        <p style={styles.subtitle}>
          Pick a display name. No password needed — this is a demo login.
        </p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Riya"
            style={styles.input}
            maxLength={24}
          />
          {error && <div style={styles.error}>{error}</div>}
          <button type="submit" style={styles.button}>
            Enter chat
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    background: 'var(--panel)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '36px 32px',
  },
  eyebrow: {
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    letterSpacing: '0.12em',
    color: 'var(--accent)',
    marginBottom: 12,
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 28,
    margin: '0 0 8px',
  },
  subtitle: {
    color: 'var(--text-muted)',
    fontSize: 14,
    margin: '0 0 24px',
    lineHeight: 1.5,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  input: {
    background: 'var(--panel-raised)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '12px 14px',
    color: 'var(--text)',
    fontSize: 15,
  },
  error: {
    color: 'var(--danger)',
    fontSize: 13,
  },
  button: {
    background: 'var(--accent)',
    color: '#1a1206',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    padding: '12px 14px',
    fontWeight: 600,
    fontSize: 15,
    cursor: 'pointer',
  },
};

export { STORAGE_KEY };
