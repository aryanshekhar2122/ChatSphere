import { io } from 'socket.io-client';
import { SOCKET_URL } from '../constants';

const socketConnection = {
  socket: null,
  connect: (userData) => {
    if (!socketConnection.socket) {
      const token = localStorage.getItem('token');
      socketConnection.socket = io(SOCKET_URL, {
        reconnectionDelayMax: 10000,
        withCredentials: true,
        auth: {
          token,
        },
      });

      socketConnection.socket.emit('setup', userData);
    }
    return socketConnection.socket;
  },
  disconnect: () => {
    if (socketConnection.socket) {
      socketConnection.socket.disconnect();
      socketConnection.socket = null;
    }
  },
};

export default socketConnection;
