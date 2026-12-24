import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Recipient } from '@/types';
import { resetAppStore } from './reset';

export interface RecipientState {
  list: Recipient[];
}

const initState: RecipientState = {
  list: [],
};

const recipientSlice = createSlice({
  name: 'recipients',
  initialState: initState,
  reducers: {
    setRecipients(state, action: PayloadAction<Recipient[]>) {
      state.list = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(resetAppStore, () => initState);
  },
});

export const { setRecipients } = recipientSlice.actions;
export default recipientSlice.reducer;
