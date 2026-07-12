import { io } from 'socket.io-client';
import { API_URL } from './api';

// A single shared socket instance for the whole app. Created lazily and
// connected manually (autoConnect: false) so we only open the connection
// once the user has "logged in" with a username.
export const socket = io(API_URL, {
  autoConnect: false,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
});
