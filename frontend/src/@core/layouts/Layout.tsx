'use client';

// ** React Import
import { useEffect, useRef } from 'react';

// ** Type Import
import { LayoutProps } from '@/@core/layouts/types';

// ** Layout Components
import VerticalLayout from './VerticalLayout';
import HorizontalLayout from './HorizontalLayout';

const Layout = (props: LayoutProps) => {
  // ** Props
  const { hidden, children, settings, saveSettings } = props;

  const isLayoutSaved = useRef(false);

  // Runs once: a small screen needs the expanded vertical menu, a large one goes back to the last chosen layout.
  useEffect(() => {
    if (isLayoutSaved.current) return;
    // The first run still sees the default settings. Saving them unchanged would overwrite the stored ones
    // before SettingsProvider reads them, so nothing is written until something has to change.
    const needsChange = hidden
      ? settings.navCollapsed || settings.layout !== 'vertical'
      : settings.layout !== settings.lastLayout;
    if (!needsChange) return;
    isLayoutSaved.current = true;

    saveSettings(
      hidden ? { ...settings, navCollapsed: false, layout: 'vertical' } : { ...settings, layout: settings.lastLayout },
    );
  }, [hidden, settings, saveSettings]);

  if (settings.layout === 'horizontal') {
    return <HorizontalLayout {...props}>{children}</HorizontalLayout>;
  }

  return <VerticalLayout {...props}>{children}</VerticalLayout>;
};

export default Layout;
