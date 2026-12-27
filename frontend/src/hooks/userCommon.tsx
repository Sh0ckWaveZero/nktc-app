import { EffectCallback, useEffect, useEffectEvent } from 'react';

const useEffectOnce = (effect: EffectCallback) => {
  const onMount = useEffectEvent(effect);

  useEffect(() => onMount(), []);
};

export { useEffectOnce };
