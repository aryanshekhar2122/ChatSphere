import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const onlineUsers = new Map();

export const initSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }
      socket.user = user;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    onlineUsers.set(userId, socket.id);
    console.log(`User connected to Socket.IO: ${socket.user.name} (${userId})`);

    // Every connected user joins their own private channel room
    socket.join(userId);

    socket.broadcast.emit('online', userId);
    socket.emit('online-users', Array.from(onlineUsers.keys()));

    socket.on('join-room', (roomId) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room: ${roomId}`);
    });

    socket.on('leave-room', (roomId) => {
      socket.leave(roomId);
      console.log(`Socket ${socket.id} left room: ${roomId}`);
    });

    socket.on('typing', ({ roomId, name }) => {
      socket.to(roomId).emit('typing', { roomId, name });
    });

    socket.on('stopTyping', ({ roomId }) => {
      socket.to(roomId).emit('stopTyping', { roomId });
    });

    socket.on('send-message', (messageData) => {
      const chatId = messageData.chatId;
      if (!chatId) return;

      // Forward message to the chat room
      socket.to(chatId.toString()).emit('receive-message', messageData);

      // Forward message directly to the recipient's private user channel (forces sidebar list state updates)
      if (messageData.receiver) {
        const receiverId = typeof messageData.receiver === 'object' ? messageData.receiver._id?.toString() : messageData.receiver.toString();
        if (receiverId) {
          socket.to(receiverId).emit('receive-message', messageData);
        }
      }
    });

    socket.on('message-read', ({ chatId, messageId, readerId }) => {
      socket.to(chatId.toString()).emit('message-read', { chatId, messageId, readerId });
    });

    socket.on('message-edited', (messageData) => {
      const { chatId } = messageData;
      if (!chatId) return;
      socket.to(chatId.toString()).emit('message-edited', messageData);
    });

    socket.on('message-deleted', ({ chatId, messageId }) => {
      socket.to(chatId.toString()).emit('message-deleted', { chatId, messageId });
    });

    socket.on('create-group', ({ groupId, name, members }) => {
      members.forEach((memberId) => {
        const memberSocketId = onlineUsers.get(memberId.toString());
        if (memberSocketId) {
          io.to(memberSocketId).emit('join-group', { groupId, name });
        }
      });
    });

    socket.on('join-group', (groupId) => {
      socket.join(groupId);
      console.log(`Socket ${socket.id} joined group room: ${groupId}`);
    });

    socket.on('leave-group', (groupId) => {
      socket.leave(groupId);
      console.log(`Socket ${socket.id} left group room: ${groupId}`);
    });

    socket.on('disconnect', async () => {
      console.log(`User disconnected from Socket.IO: ${socket.user.name} (${userId})`);
      onlineUsers.delete(userId);
      
      try {
        const user = await User.findById(userId);
        if (user) {
          user.status = 'offline';
          user.lastSeen = new Date();
          await user.save();
        }
      } catch (err) {
        console.error('Error updating offline status in DB:', err.message);
      }

      io.emit('offline', userId);
    });
  });
};

export { onlineUsers };
