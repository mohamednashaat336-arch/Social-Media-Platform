import client, { readData } from './client';

export const getNotifications = (params) => readData(client.get('/notifications', { params }));
export const getUnreadCount = () => readData(client.get('/notifications/unread-count'));
export const markRead = (id) => readData(client.put(`/notifications/${id}/read`));
export const markAllRead = () => readData(client.put('/notifications/read-all'));
