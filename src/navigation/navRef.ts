import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from '@/types';

export const navRef = createNavigationContainerRef<RootStackParamList>();

export function goTo<K extends keyof RootStackParamList>(
  ...args: undefined extends RootStackParamList[K]
    ? [screen: K] | [screen: K, params: RootStackParamList[K]]
    : [screen: K, params: RootStackParamList[K]]
): void {
  if (!navRef.isReady()) {
    return;
  }
  const [screen, params] = args;
  (navRef.navigate as (name: K, p?: RootStackParamList[K]) => void)(
    screen,
    params,
  );
}
