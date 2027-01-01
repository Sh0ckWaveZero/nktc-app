import { createContext } from 'react';
import type { AppAbility } from '@/configs/acl';

const AbilityContext = createContext<AppAbility>(undefined!);

export default AbilityContext;
