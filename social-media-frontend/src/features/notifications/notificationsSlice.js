import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getUnreadCount } from '../../api/notificationsApi';

export const refreshUnread = createAsyncThunk('notifications/refreshUnread', getUnreadCount);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: { unread: 0, requestId: null },
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(refreshUnread.pending, (state, action) => { state.requestId = action.meta.requestId; })
      .addCase(refreshUnread.fulfilled, (state, action) => {
        if (state.requestId === action.meta.requestId) state.unread = action.payload.count;
      });
  },
});

export default notificationsSlice.reducer;
