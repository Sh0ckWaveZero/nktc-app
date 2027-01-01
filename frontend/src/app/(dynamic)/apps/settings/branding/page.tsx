'use client';

import AclGuard from '@/@core/components/auth/AclGuard';
import BrandingSettingsPage from '@/views/apps/settings/branding/BrandingSettingsPage';

export default function BrandingPage() {
  return <AclGuard aclAbilities={{ action: 'manage', subject: 'settings-branding-page' }} guestGuard={false}><BrandingSettingsPage /></AclGuard>;
}
