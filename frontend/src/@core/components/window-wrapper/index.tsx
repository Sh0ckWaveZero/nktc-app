// ** React Imports
import { ReactNode, useSyncExternalStore } from 'react';

import FallbackSpinner from '@/@core/components/spinner';

interface Props {
  children: ReactNode;
}

const subscribe = () => () => undefined;

const WindowWrapper = ({ children }: Props) => {
  // false while server rendering and hydrating, true once the browser takes over
  const isWindowReady = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  if (!isWindowReady) return <FallbackSpinner />;
  return <>{children}</>;
};

export default WindowWrapper;
