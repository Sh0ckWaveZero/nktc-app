import { render } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { Settings } from '@/@core/context/settingsContext';

import Layout from '../Layout';

vi.mock('../VerticalLayout', () => ({ default: () => <div>vertical</div> }));
vi.mock('../HorizontalLayout', () => ({ default: () => <div>horizontal</div> }));

const settings: Settings = {
  skin: 'default',
  mode: 'light',
  modePreference: 'light',
  colorPreset: 'blue',
  cornerRadius: 'medium',
  appBarBlur: true,
  direction: 'ltr',
  navCollapsed: true,
  themeColor: 'primary',
  contentWidth: 'boxed',
  layout: 'vertical',
  lastLayout: 'horizontal',
  verticalNavToggleType: 'accordion',
  fontScale: 1,
  fontFamily: 'system',
};
const saveSettings = vi.fn();
const createLayout = (hidden: boolean) => (
  <Layout hidden={hidden} settings={settings} saveSettings={saveSettings}>
    {null}
  </Layout>
);

beforeEach(() => {
  saveSettings.mockClear();
});

it('expands the vertical menu once on a small screen', () => {
  const { rerender } = render(createLayout(true));
  rerender(createLayout(false));

  expect(saveSettings.mock.calls).toEqual([[{ ...settings, navCollapsed: false, layout: 'vertical' }]]);
});

it('restores the last layout and keeps the menu collapsed on a large screen', () => {
  render(createLayout(false));

  expect(saveSettings.mock.calls).toEqual([[{ ...settings, layout: 'horizontal' }]]);
});

it('does not write settings that are already right, which would replace the stored ones', () => {
  render(
    <Layout
      hidden={false}
      settings={{ ...settings, layout: 'horizontal', lastLayout: 'horizontal' }}
      saveSettings={saveSettings}
    >
      {null}
    </Layout>,
  );

  expect(saveSettings).not.toHaveBeenCalled();
});
