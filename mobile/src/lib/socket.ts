import { io, Socket } from 'socket.io-client';
import { api } from './api';

let socket: Socket | null = null;

export function getSocket() {
  return socket;
}

export function initSocket(userId: string) {
  const baseURL = api.defaults.baseURL || 'http://localhost:4000';
  if (socket) {
    try { socket.disconnect(); } catch {}
    socket = null;
  }
  socket = io(baseURL as string, { transports: ['websocket'], autoConnect: true });
  socket.on('connect', () => {
    try {
      socket?.emit('subscribe-user', userId);
    } catch {}
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    try { socket.off(); } catch {}
    try { socket.disconnect(); } catch {}
    socket = null;
  }
}
