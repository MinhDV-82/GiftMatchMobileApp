import { configureStore } from '@reduxjs/toolkit';
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from 'react-redux';
import recipientReducer from './recipientSlice';
import wishlistReducer from './wishlistSlice';

export const store = configureStore({
  reducer: {
    recipients: recipientReducer,
    wishlist: wishlistReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export { resetAppStore } from './reset';
export * from './recipientSlice';
export * from './wishlistSlice';
