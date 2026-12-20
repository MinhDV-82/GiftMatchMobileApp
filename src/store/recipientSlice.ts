import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Recipient } from '@/types';
import { resetAppStore } from './reset';

export interface RecipientState {
  list: Recipient[];
  loading: boolean;
  err: string;
}

const initState: RecipientState = {
  list: [],
  loading: false,
  err: '',
};

const recipientSlice = createSlice({
  name: 'recipients',
  initialState: initState,
  reducers: {
    setRecipients(state, action: PayloadAction<Recipient[]>) {
      state.list = action.payload;
    },
    setRecipientsLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setRecipientsErr(state, action: PayloadAction<string>) {
      state.err = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(resetAppStore, () => initState);
  },
});

export const { setRecipients, setRecipientsLoading, setRecipientsErr } =
  recipientSlice.actions;
export default recipientSlice.reducer;
