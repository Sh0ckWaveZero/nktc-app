import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/** False on the server and while hydrating its markup, true everywhere else. */
export const useIsHydrated = (): boolean =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
