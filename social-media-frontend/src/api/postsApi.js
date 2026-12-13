import client, { readData } from './client';

export const getPosts = (params) => readData(client.get('/posts', { params }));
export const getPost = (id) => readData(client.get(`/posts/${id}`));
export const createPost = (form) => readData(client.post('/posts', form));
export const updatePost = (id, content) => readData(client.put(`/posts/${id}`, { content }));
export const deletePost = (id) => readData(client.delete(`/posts/${id}`));
export const toggleLike = (id) => readData(client.put(`/posts/${id}/like`));
export const getComments = (id, params) => readData(client.get(`/comments/post/${id}`, { params }));
export const createComment = (id, content) => readData(client.post(`/comments/post/${id}`, { content }));
export const deleteComment = (id) => readData(client.delete(`/comments/${id}`));
