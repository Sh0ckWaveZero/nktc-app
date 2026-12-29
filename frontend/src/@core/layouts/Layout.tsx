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

  // Responsive layout changes must not overwrite the account's desktop menu preference.
  useEffect(() => {
    if (isLayoutSaved.current) return;
    // The first run still sees the default settings. Saving them unchanged would overwrite the stored ones
    // before SettingsProvider reads them, so nothing is written until something has to change.
    if (hidden || settings.layout === settings.lastLayout) return;
    isLayoutSaved.current = true;

    saveSettings({ ...settings, layout: settings.lastLayout });
  }, [hidden, settings, saveSettings]);

  if (hidden) {
    return (
      <VerticalLayout {...props} settings={{ ...settings, navCollapsed: false, layout: 'vertical' }}>
        {children}
      </VerticalLayout>
    );
  }
  if (settings.layout === 'horizontal') {
    return <HorizontalLayout {...props}>{children}</HorizontalLayout>;
  }

  return <VerticalLayout {...props}>{children}</VerticalLayout>;
};

export default Layout;
