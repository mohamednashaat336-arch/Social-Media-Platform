import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getUser } from '../../api/usersApi';
import { errorMessage } from '../../api/client';

export const loadProfile = createAsyncThunk('users/loadProfile', async (id, { rejectWithValue }) => {
  try { return await getUser(id); }
  catch (error) { return rejectWithValue(errorMessage(error)); }
});

const usersSlice = createSlice({
  name: 'users',
  initialState: { user: null, postsCount: 0, status: 'idle', error: '', requestId: null },
  reducers: {
    replaceProfile(state, action) { state.user = action.payload; },
  },
  extraReducers(builder) {
    builder
      .addCase(loadProfile.pending, (state, action) => {
        state.requestId = action.meta.requestId;
        state.status = 'loading';
        state.error = '';
        state.user = null;
      })
      .addCase(loadProfile.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        Object.assign(state, action.payload, { status: 'ready' });
      })
      .addCase(loadProfile.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = 'failed';
        state.error = action.payload || 'Could not load the profile.';
      });
  },
});

export const { replaceProfile } = usersSlice.actions;
export default usersSlice.reducer;
