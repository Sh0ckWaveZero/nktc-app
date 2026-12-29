import { createMongoAbility } from '@casl/ability';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';

import { appTheme } from '@/@core/theme/__tests__/fixtures';
import type { Permission } from '@/configs/permissions';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

const RECT = { x: 0, y: 0, top: 0, left: 0, right: 1400, bottom: 900, width: 1400, height: 900, toJSON: () => ({}) };

/** happy-dom ไม่มี layout จึงต้องบอกขนาดให้ DataGrid วาดแถว */
export const giveElementsASize = () =>
  Object.defineProperties(HTMLElement.prototype, {
    getBoundingClientRect: { configurable: true, value: () => RECT },
    clientWidth: { configurable: true, get: () => RECT.width },
    clientHeight: { configurable: true, get: () => RECT.height },
    offsetWidth: { configurable: true, get: () => RECT.width },
    offsetHeight: { configurable: true, get: () => RECT.height },
  });

/** render พร้อม theme, React Query และสิทธิ์ของบทบาทที่กำหนด */
export const renderWithApp = (page: ReactElement, permissions: readonly Permission[]) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });
  const ability = createMongoAbility(permissions.map((subject) => ({ action: 'manage', subject })));

  return render(
    <ThemeProvider theme={appTheme}>
      <AbilityContext.Provider value={ability as never}>
        <QueryClientProvider client={client}>{page}</QueryClientProvider>
      </AbilityContext.Provider>
    </ThemeProvider>,
  );
};
