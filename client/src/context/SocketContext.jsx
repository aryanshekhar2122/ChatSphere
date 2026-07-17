import { createContext, useEffect, useState } from 'react';
import socketConnection from '../socket/socketConnection';
import useAuth from '../hooks/useAuth';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  useEffect(() => {
    if (user) {
      const socketInstance = socketConnection.connect(user);
      setSocket(socketInstance);

      socketInstance.on('online', (userId) => {
        setOnlineUsers((prev) => {
          const updated = new Set(prev);
          updated.add(userId);
          return updated;
        });
      });

      socketInstance.on('offline', (userId) => {
        setOnlineUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(userId);
          return updated;
        });
      });

      socketInstance.on('online-users', (userIds) => {
        setOnlineUsers(new Set(userIds));
      });

      return () => {
        socketInstance.off('online');
        socketInstance.off('offline');
        socketInstance.off('online-users');
        socketConnection.disconnect();
        setSocket(null);
      };
    } else {
      socketConnection.disconnect();
      setSocket(null);
      setOnlineUsers(new Set());
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};
