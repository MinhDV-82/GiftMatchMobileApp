import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { WishlistItem, WishlistShare } from '@/types';
import { resetAppStore } from './reset';

export interface WishlistState {
  items: WishlistItem[];
  share: WishlistShare | null;
}

const initState: WishlistState = {
  items: [],
  share: null,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: initState,
  reducers: {
    setWishlistItems(state, action: PayloadAction<WishlistItem[]>) {
      state.items = action.payload;
    },
    setWishlistShare(state, action: PayloadAction<WishlistShare | null>) {
      state.share = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(resetAppStore, () => initState);
  },
});

export const { setWishlistItems, setWishlistShare } = wishlistSlice.actions;
export default wishlistSlice.reducer;
