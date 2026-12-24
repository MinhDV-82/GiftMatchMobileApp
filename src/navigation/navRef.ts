import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from '@/types';

export const navRef = createNavigationContainerRef<RootStackParamList>();

export function goTo(name: keyof RootStackParamList, params?: object): void {
  if (!navRef.isReady()) {
    return;
  }
  (navRef.navigate as (screen: string, data?: object) => void)(name, params);
}

export function resetTo(name: keyof RootStackParamList, params?: object): void {
  if (!navRef.isReady()) {
    return;
  }
  navRef.reset({
    index: 0,
    routes: [{ name, params: params as never }],
  });
}
