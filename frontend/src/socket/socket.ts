import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let _socket: Socket | null = null;

export function getSocket(): Socket {
  if (!_socket) {
    _socket = io(SOCKET_URL, {
      auth: { token: localStorage.getItem('accessToken') },
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      transports: ['websocket', 'polling'],
    });
  }
  return _socket;
}

export function connect(): void {
  getSocket().connect();
}

export function disconnect(): void {
  if (_socket) {
    _socket.disconnect();
    _socket = null;
  }
}

export default { getSocket, connect, disconnect };
