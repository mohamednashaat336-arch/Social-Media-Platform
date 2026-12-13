import client, { readData } from './client';

export const login = (fields) => readData(client.post('/auth/login', fields));
export const register = (fields) => readData(client.post('/auth/register', fields));
export const getSession = () => readData(client.get('/auth/profile'));
