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

it('shows vertical navigation on small screens without saving the mobile layout', () => {
  const { getByText } = render(createLayout(true));
  expect(getByText('vertical')).toBeInTheDocument();
  expect(saveSettings).not.toHaveBeenCalled();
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
