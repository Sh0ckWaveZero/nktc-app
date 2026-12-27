import { createMongoAbility } from '@casl/ability';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import type { Settings } from '@/@core/context/settingsContext';
import ThemeComponent from '@/@core/theme/ThemeComponent';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import HorizontalNavGroup from '../components/horizontal/navigation/HorizontalNavGroup';

const route = vi.hoisted(() => ({ pathname: '/home' }));

vi.mock('next/navigation', () => ({ usePathname: () => route.pathname }));

const settings: Settings = {
  skin: 'default',
  mode: 'light',
  modePreference: 'light',
  colorPreset: 'blue',
  cornerRadius: 'medium',
  appBarBlur: true,
  direction: 'ltr',
  navCollapsed: false,
  themeColor: 'primary',
  contentWidth: 'boxed',
  verticalNavToggleType: 'accordion',
  fontScale: 1,
  fontFamily: 'system',
};
const ability = createMongoAbility([{ action: 'manage', subject: 'all' }]);
const permission = { action: 'read', subject: 'page' };

const createGroup = () => (
  <AbilityContext.Provider value={ability}>
    <ThemeComponent settings={settings}>
      <HorizontalNavGroup
        settings={settings}
        item={{ title: 'ครู', ...permission, children: [{ title: 'รายชื่อครู', path: '/teacher/list', ...permission }] }}
      />
    </ThemeComponent>
  </AbilityContext.Provider>
);

it('opens on hover and closes when the page changes', async () => {
  const { rerender } = render(createGroup());
  expect(screen.getByText('รายชื่อครู')).not.toBeVisible();

  fireEvent.mouseEnter(screen.getByText('ครู').closest('.menu-group')!);
  await waitFor(() => expect(screen.getByText('รายชื่อครู')).toBeVisible());

  route.pathname = '/teacher/list';
  rerender(createGroup());
  await waitFor(() => expect(screen.getByText('รายชื่อครู')).not.toBeVisible());
});
