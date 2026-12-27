import { createContext } from 'react';
import type { AnyAbility } from '@casl/ability';

const AbilityContext = createContext<AnyAbility>(undefined!);

export default AbilityContext;
