import { combineReducers, configureStore } from '@reduxjs/toolkit';
import auth, { logout, TOKEN_KEY } from './features/auth/authSlice';
import posts from './features/posts/postsSlice';
import users from './features/users/usersSlice';
import notifications from './features/notifications/notificationsSlice';
import { connectSession } from './api/client';

const appReducer = combineReducers({ auth, posts, users, notifications });
export const store = configureStore({
  reducer: (state, action) => appReducer(logout.match(action) ? undefined : state, action),
});

let savedToken = store.getState().auth.token;
store.subscribe(() => {
  const { token } = store.getState().auth;
  if (token === savedToken) return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
  savedToken = token;
});

connectSession(() => store.getState().auth.token, () => store.dispatch(logout()));
