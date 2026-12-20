import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { EventItem } from '@/types';
import { resetAppStore } from './reset';

export interface EventState {
  list: EventItem[];
  unreadCount: number;
  loading: boolean;
  err: string;
}

const initState: EventState = {
  list: [],
  unreadCount: 0,
  loading: false,
  err: '',
};

const eventSlice = createSlice({
  name: 'events',
  initialState: initState,
  reducers: {
    setEvents(state, action: PayloadAction<EventItem[]>) {
      state.list = action.payload;
    },
    setUnreadCount(state, action: PayloadAction<number>) {
      state.unreadCount = action.payload;
    },
    setEventsLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setEventsErr(state, action: PayloadAction<string>) {
      state.err = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(resetAppStore, () => initState);
  },
});

export const { setEvents, setUnreadCount, setEventsLoading, setEventsErr } =
  eventSlice.actions;
export default eventSlice.reducer;
