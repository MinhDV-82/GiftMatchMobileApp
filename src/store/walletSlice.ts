import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { WalletInfo } from '@/types';
import { resetAppStore } from './reset';

export interface WalletState {
  info: WalletInfo | null;
  loading: boolean;
  err: string;
}

const initState: WalletState = {
  info: null,
  loading: false,
  err: '',
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState: initState,
  reducers: {
    setWalletInfo(state, action: PayloadAction<WalletInfo | null>) {
      state.info = action.payload;
    },
    setWalletLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setWalletErr(state, action: PayloadAction<string>) {
      state.err = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(resetAppStore, () => initState);
  },
});

export const { setWalletInfo, setWalletLoading, setWalletErr } =
  walletSlice.actions;
export default walletSlice.reducer;
