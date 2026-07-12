import { useEffect, useState } from 'react';
import Login, { STORAGE_KEY } from './components/Login';
import ChatHeader from './components/ChatHeader';
import MessageList from './components/MessageList';
import TypingIndicator from './components/TypingIndicator';
import MessageInput from './components/MessageInput';
import { useChat } from './hooks/useChat';

export default function App() {
  const [username, setUsername] = useState(() => localStorage.getItem(STORAGE_KEY) || '');

  if (!username) {
    return <Login onLogin={setUsername} />;
  }

  return (
    <ChatScreen
      username={username}
      onLogout={() => {
        localStorage.removeItem(STORAGE_KEY);
        setUsername('');
      }}
    />
  );
}

function ChatScreen({ username, onLogout }) {
  const {
    messages,
    onlineUsers,
    typingUsers,
    connectionStatus,
    historyError,
    sendError,
    sendMessage,
    notifyTyping,
    stopTyping,
  } = useChat(username);

  useEffect(() => {
    document.title = `Chat · ${username}`;
  }, [username]);

  return (
    <div style={styles.screen}>
      <ChatHeader
        username={username}
        connectionStatus={connectionStatus}
        onlineUsers={onlineUsers}
        onLogout={onLogout}
      />
      <MessageList messages={messages} username={username} historyError={historyError} />
      <TypingIndicator typingUsers={typingUsers} />
      <MessageInput
        onSend={sendMessage}
        onTyping={notifyTyping}
        onStopTyping={stopTyping}
        disabled={connectionStatus === 'disconnected'}
        sendError={sendError}
      />
    </div>
  );
}

const styles = {
  screen: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: 720,
    margin: '0 auto',
    background: 'var(--bg)',
  },
};
