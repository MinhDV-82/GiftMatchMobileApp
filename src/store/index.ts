import { configureStore } from '@reduxjs/toolkit';
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from 'react-redux';
import eventReducer from './eventSlice';
import recipientReducer from './recipientSlice';
import walletReducer from './walletSlice';
import wishlistReducer from './wishlistSlice';

export function makeStore() {
  return configureStore({
    reducer: {
      wallet: walletReducer,
      recipients: recipientReducer,
      wishlist: wishlistReducer,
      events: eventReducer,
    },
  });
}

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export { resetAppStore } from './reset';
export * from './walletSlice';
export * from './recipientSlice';
export * from './wishlistSlice';
export * from './eventSlice';
