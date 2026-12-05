import { io } from 'socket.io-client';
import { getToken } from './api';

let socket;

export function connectSocket() {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000', {
      auth: (cb) => cb({ token: getToken() }),
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) socket.disconnect();
  socket = null;
}
