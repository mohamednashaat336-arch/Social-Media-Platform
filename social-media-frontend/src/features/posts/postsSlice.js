import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getPosts } from '../../api/postsApi';
import { errorMessage } from '../../api/client';

export const loadFeed = createAsyncThunk('posts/loadFeed', async (page, { rejectWithValue }) => {
  try { return await getPosts({ page, limit: 8 }); }
  catch (error) { return rejectWithValue(errorMessage(error)); }
});

const postsSlice = createSlice({
  name: 'posts',
  initialState: { posts: [], page: 1, limit: 8, total: 0, status: 'idle', error: '', requestId: null },
  reducers: {
    replaceFeedPost(state, action) {
      const index = state.posts.findIndex((post) => post._id === action.payload._id);
      if (index !== -1) Object.assign(state.posts[index], action.payload);
    },
  },
  extraReducers(builder) {
    builder
      .addCase(loadFeed.pending, (state, action) => {
        state.requestId = action.meta.requestId;
        state.status = 'loading';
        state.error = '';
      })
      .addCase(loadFeed.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        Object.assign(state, action.payload, { status: 'ready' });
      })
      .addCase(loadFeed.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = 'failed';
        state.error = action.payload || 'Could not load the feed.';
      });
  },
});

export const { replaceFeedPost } = postsSlice.actions;
export default postsSlice.reducer;
