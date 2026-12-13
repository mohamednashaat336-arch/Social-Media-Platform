import client, { readData } from './client';

export const getUsers = (params) => readData(client.get('/users', { params }));
export const getUser = (id) => readData(client.get(`/users/${id}`));
export const getUserPosts = (id, params) => readData(client.get(`/users/${id}/posts`, { params }));
export const updateProfile = (form) => readData(client.put('/users/profile', form));
