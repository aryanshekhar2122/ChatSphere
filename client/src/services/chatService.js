import api from './api';

export const accessChatAPI = async (userId) => {
  const response = await api.post('/chats', { userId });
  return response.data;
};

export const fetchChatsAPI = async () => {
  const response = await api.get('/chats');
  return response.data;
};

export const createGroupChatAPI = async (name, users) => {
  const response = await api.post('/chats/group', { name, users });
  return response.data;
};

export const renameGroupAPI = async (chatId, chatName) => {
  const response = await api.put('/chats/rename', { chatId, chatName });
  return response.data;
};

export const addToGroupAPI = async (chatId, userId) => {
  const response = await api.put('/chats/groupadd', { chatId, userId });
  return response.data;
};

export const removeFromGroupAPI = async (chatId, userId) => {
  const response = await api.put('/chats/groupremove', { chatId, userId });
  return response.data;
};

export const deleteChatAPI = async (chatId) => {
  const response = await api.delete(`/chats/${chatId}`);
  return response.data;
};

