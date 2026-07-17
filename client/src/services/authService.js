import api from './api';

export const registerAPI = async (name, email, password) => {
  const response = await api.post('/auth/register', { name, email, password });
  return response.data;
};

export const loginAPI = async (name, password) => {
  const response = await api.post('/auth/login', { name, password });
  return response.data;
};

export const logoutAPI = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

export const updateProfileAPI = async (profileData) => {
  const response = await api.put('/users/profile', profileData);
  return response.data;
};

export const uploadAvatarAPI = async (formData) => {
  const response = await api.post('/users/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const searchUsersAPI = async (searchQuery) => {
  const response = await api.get(`/users?search=${searchQuery}`);
  return response.data;
};

export const getUserDetailsAPI = async (userId) => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};
