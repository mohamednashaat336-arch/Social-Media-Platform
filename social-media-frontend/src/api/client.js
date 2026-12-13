import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:3080').replace(/\/+$/, '');
const client = axios.create({ baseURL, timeout: 12000 });

export function connectSession(getToken, onExpired) {
  client.interceptors.request.use((config) => {
    const token = getToken();
    if (token && config.url !== '/auth/login' && config.url !== '/auth/register') {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(undefined, (error) => {
    const token = getToken();
    if (token && error.response?.status === 401 &&
        error.config?.headers.Authorization === `Bearer ${token}`) {
      onExpired();
    }
    return Promise.reject(error);
  });
}

export async function readData(request) {
  const { data } = await request;
  if (data.status !== 'success') throw new Error(data.message || 'Request failed.');
  return data.data;
}

export function errorMessage(error) {
  if (error.code === 'ERR_NETWORK') return 'Cannot reach the API. Check that the backend is running.';
  if (error.code === 'ECONNABORTED') return 'The API took too long to respond. Try again.';
  const body = error.response?.data;
  return body?.message || body?.data?.message || error.message || 'Something went wrong.';
}

export function uploadUrl(path) {
  if (!path) return '';
  const normalized = path.replace(/\\/g, '/');
  if (!normalized.startsWith('uploads/')) return '';
  const filename = normalized.slice('uploads/'.length);
  return `${baseURL}/uploads/${encodeURIComponent(filename)}`;
}

export function imageError(file) {
  if (!file) return '';
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return 'Choose a PNG, JPEG or WebP image.';
  return file.size > 5 * 1024 * 1024 ? 'Choose an image no larger than 5 MB.' : '';
}

export default client;
