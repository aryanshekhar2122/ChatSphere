import { createContext, useState, useEffect } from 'react';
import useSocket from '../hooks/useSocket';
import useAuth from '../hooks/useAuth';
import { playMessageSound } from '../utils/sound';
import {
  fetchChatsAPI,
  accessChatAPI,
  createGroupChatAPI,
  renameGroupAPI,
  addToGroupAPI,
  removeFromGroupAPI,
  deleteChatAPI,
} from '../services/chatService';
import {
  sendMessageAPI,
  fetchAllMessagesAPI,
  deleteMessageAPI,
  editMessageAPI,
  markAsReadAPI,
} from '../services/messageService';

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingState, setTypingState] = useState({ chatId: null, name: null });
  const [notifications, setNotifications] = useState([]);

  const fetchChats = async () => {
    try {
      const res = await fetchChatsAPI();
      if (res.success) {
        const combined = [
          ...(res.data.chats || []).map((c) => ({ ...c, isGroupChat: false })),
          ...(res.data.groups || []).map((g) => ({ ...g, isGroupChat: true, chatName: g.name })),
        ];
        combined.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        setChats(combined);
      }
    } catch (err) {
      console.error('Error fetching chats:', err);
    }
  };

  const accessChat = async (userId) => {
    try {
      const res = await accessChatAPI(userId);
      if (res.success) {
        if (!chats.find((c) => c._id === res.data._id)) {
          setChats((prev) => [res.data, ...prev]);
        }
        setSelectedChat(res.data);
        return res.data;
      }
    } catch (err) {
      console.error('Error accessing chat:', err);
    }
  };

  const createGroupChat = async (name, usersArray) => {
    try {
      const res = await createGroupChatAPI(name, usersArray);
      if (res.success) {
        const formattedGroup = {
          ...res.data,
          isGroupChat: true,
          chatName: res.data.name,
        };
        setChats((prev) => [formattedGroup, ...prev]);
        setSelectedChat(formattedGroup);
        return formattedGroup;
      }
    } catch (err) {
      console.error('Error creating group chat:', err);
      throw err;
    }
  };

  const deleteChat = async (chatId) => {
    try {
      const res = await deleteChatAPI(chatId);
      if (res.success) {
        setChats((prev) => prev.filter((c) => c._id !== chatId));
        if (selectedChat?._id === chatId) {
          setSelectedChat(null);
        }
        return true;
      }
    } catch (err) {
      console.error('Error deleting chat:', err);
      throw err;
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      const res = await fetchAllMessagesAPI(chatId);
      if (res.success) {
        setMessages(res.data);
        await markAsReadAPI(chatId);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const sendMessage = async (chatId, content, attachments = [], replyToId = null) => {
    try {
      const formData = new FormData();
      formData.append('chatId', chatId);
      if (content) formData.append('text', content);
      if (replyToId) formData.append('replyTo', replyToId);
      if (attachments && attachments.length > 0) {
        attachments.forEach((file) => {
          formData.append('attachments', file);
        });
      }

      const res = await sendMessageAPI(formData);
      if (res.success) {
        setMessages((prev) => [...prev, res.data]);
        
        if (socket) {
          socket.emit('send-message', res.data);
        }

        setChats((prevChats) =>
          prevChats.map((c) => (c._id === chatId ? { ...c, latestMessage: res.data } : c))
        );

        return res.data;
      }
    } catch (err) {
      console.error('Error sending message:', err);
      throw err;
    }
  };

  const deleteMessage = async (messageId) => {
    try {
      const res = await deleteMessageAPI(messageId);
      if (res.success) {
        setMessages((prev) => prev.filter((m) => m._id !== messageId));
        if (socket) {
          socket.emit('message-deleted', { chatId: selectedChat?._id, messageId });
        }
      }
    } catch (err) {
      console.error('Error deleting message:', err);
    }
  };

  const editMessage = async (messageId, newContent) => {
    try {
      const res = await editMessageAPI(messageId, newContent);
      if (res.success) {
        setMessages((prev) =>
          prev.map((m) => (m._id === messageId ? { ...m, text: res.data.text, edited: true } : m))
        );
        if (socket) {
          socket.emit('message-edited', res.data);
        }
      }
    } catch (err) {
      console.error('Error editing message:', err);
    }
  };

  useEffect(() => {
    if (!socket) return;

    socket.on('receive-message', (newMessageReceived) => {
      const activeChatId = selectedChat ? selectedChat._id : null;

      // Play soft sound chime and trigger desktop notifications
      playMessageSound();
      if (
        localStorage.getItem('notificationsEnabled') !== 'false' &&
        Notification.permission === 'granted' &&
        document.hidden
      ) {
        new Notification(`New message from ${newMessageReceived.sender?.name || 'User'}`, {
          body: newMessageReceived.text || 'Sent an attachment',
        });
      }

      if (!activeChatId || activeChatId !== newMessageReceived.chatId) {
        setNotifications((prev) => {
          if (!prev.find((n) => n._id === newMessageReceived._id)) {
            return [newMessageReceived, ...prev];
          }
          return prev;
        });

        setChats((prevChats) =>
          prevChats.map((c) =>
            c._id === newMessageReceived.chatId ? { ...c, latestMessage: newMessageReceived } : c
          )
        );
      } else {
        setMessages((prev) => {
          if (prev.find((m) => m._id === newMessageReceived._id)) {
            return prev;
          }
          return [...prev, newMessageReceived];
        });
        markAsReadAPI(activeChatId).catch((err) => console.error(err));

        socket.emit('read receipt', {
          chatId: activeChatId,
          userId: user._id,
          readByUsername: user.name,
        });
      }
    });

    socket.on('typing', ({ roomId, name }) => {
      setTypingState({ chatId: roomId, name });
    });

    socket.on('stopTyping', (room) => {
      setTypingState({ chatId: null, name: null });
    });

    socket.on('message-edited', (editedMessage) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === editedMessage._id ? editedMessage : m))
      );
    });

    socket.on('message-deleted', ({ messageId }) => {
      setMessages((prev) => prev.filter((m) => m._id !== messageId));
    });

    return () => {
      socket.off('receive-message');
      socket.off('typing');
      socket.off('stopTyping');
      socket.off('message-edited');
      socket.off('message-deleted');
    };

  }, [socket, selectedChat, user]);

  return (
    <ChatContext.Provider
      value={{
        chats,
        selectedChat,
        messages,
        typingState,
        notifications,
        setNotifications,
        setSelectedChat,
        fetchChats,
        accessChat,
        createGroupChat,
        deleteChat,
        fetchMessages,
        sendMessage,
        deleteMessage,
        editMessage,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
