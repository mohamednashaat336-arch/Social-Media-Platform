import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as authApi from '../../api/authApi';
import { errorMessage } from '../../api/client';

export const TOKEN_KEY = 'commonroom.token';
const savedToken = localStorage.getItem(TOKEN_KEY);

export const signIn = createAsyncThunk('auth/signIn', async ({ register, fields }, { rejectWithValue }) => {
  try {
    return await (register ? authApi.register(fields) : authApi.login(fields));
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
});

export const restoreSession = createAsyncThunk('auth/restoreSession', async (_, { rejectWithValue }) => {
  try {
    return await authApi.getSession();
  } catch (error) {
    return rejectWithValue(errorMessage(error));
  }
}, { condition: (_, { getState }) => getState().auth.status !== 'loading' });

const emptySession = { signedOut: false, token: null, user: null, status: 'idle', error: '', requestId: null };

const authSlice = createSlice({
  name: 'auth',
  initialState: { ...emptySession, token: savedToken },
  reducers: {
    logout: () => ({ ...emptySession, signedOut: true }),
    setUser(state, action) { state.user = action.payload; },
    clearAuthError(state) { state.error = ''; },
  },
  extraReducers(builder) {
    for (const task of [signIn, restoreSession]) {
      builder
        .addCase(task.pending, (state, action) => {
          state.status = 'loading';
          state.error = '';
          state.requestId = action.meta.requestId;
        })
        .addCase(task.fulfilled, (state, action) => {
          if (state.requestId !== action.meta.requestId) return;
          state.status = 'idle';
          state.user = action.payload.user;
          state.signedOut = false;
          if (action.payload.token) state.token = action.payload.token;
        })
        .addCase(task.rejected, (state, action) => {
          if (state.requestId !== action.meta.requestId) return;
          state.status = 'failed';
          state.error = action.payload || 'Could not sign in.';
        });
    }
  },
});

export const { logout, setUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
