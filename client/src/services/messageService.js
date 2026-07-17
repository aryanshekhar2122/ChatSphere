import api from './api';

export const sendMessageAPI = async (formData) => {
  const response = await api.post('/messages', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const fetchAllMessagesAPI = async (chatId) => {
  const response = await api.get(`/messages/${chatId}`);
  return response.data;
};

export const deleteMessageAPI = async (messageId) => {
  const response = await api.delete(`/messages/${messageId}`);
  return response.data;
};

export const editMessageAPI = async (messageId, content) => {
  const response = await api.put(`/messages/${messageId}`, { content });
  return response.data;
};

export const markAsReadAPI = async (chatId) => {
  const response = await api.put(`/messages/read/${chatId}`);
  return response.data;
};
