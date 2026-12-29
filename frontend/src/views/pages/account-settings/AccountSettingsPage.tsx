'use client';

import Grid from '@mui/material/Grid';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { lazy, SyntheticEvent, useState } from 'react';
import { AppTextField } from '@/@core/components/form';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import List from '@mui/material/List';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import TabContext from '@mui/lab/TabContext';
import { styled } from '@mui/material/styles';
import MuiTab, { TabProps } from '@mui/material/Tab';
import TabAccount from '@/views/pages/account-settings/TabAccount';
import TabSecurity from '@/views/pages/account-settings/TabSecurity';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import FormSkeleton from '@/@core/components/skeleton/form-skeleton';
import { isEmpty } from '@/@core/utils/utils';
import React from 'react';
import NextLink from 'next/link';
import PageHeader from '@/@core/components/page-header';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import TabAppearance from '@/views/pages/account-settings/appearance/TabAppearance';
import { CogOutline, LockOutline, PaletteOutline, AccountOutline } from '@/@core/components/icon/lucide';

const TabTeacherAccount = lazy(() => import('@/views/pages/account-settings/TabTeacherAccount'));

const SECTIONS = [
  { id: 'account', label: 'ข้อมูลส่วนตัว', icon: <AccountOutline /> },
  { id: 'security', label: 'ความปลอดภัย', icon: <LockOutline /> },
  { id: 'appearance', label: 'รูปลักษณ์', icon: <PaletteOutline /> },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

const getSectionHref = (id: SectionId) => `/pages/account-settings?tab=${id}`;

const SectionSkeleton = () => (
  <CardContent>
    <FormSkeleton id='account-settings-skeleton' label='กำลังโหลดข้อมูลบัญชี' hasPhoto />
  </CardContent>
);

const AccountSection = () => {
  const auth = useAuth();
  const { isTeacher } = useRole();

  if (isEmpty(auth?.user)) return <SectionSkeleton />;

  return isTeacher ? <TabTeacherAccount /> : <TabAccount />;
};

const SECTION_CONTENT: Record<SectionId, ReactNode> = {
  account: <AccountSection />,
  security: <TabSecurity />,
  appearance: <TabAppearance />,
};

const AccountSettings = () => {
  const router = useRouter();
  const tab = useSearchParams().get('tab');
  const activeId = SECTIONS.find((section) => section.id === tab)?.id ?? 'account';

  return (
    <Grid container spacing={{ xs: 4, md: 6 }} id='account-settings-page'>
      <Grid size={12}>
        <PageHeader title='ตั้งค่าบัญชี' icon={<CogOutline />} />
      </Grid>
      <Grid size={{ xs: 12, md: 4, lg: 3 }}>
        <AppTextField
          id='account-settings-section-select'
          select
          label='หัวข้อ'
          value={activeId}
          onChange={(event) => router.replace(getSectionHref(event.target.value as SectionId), { scroll: false })}
          sx={{ display: { md: 'none' } }}
        >
          {SECTIONS.map((section) => (
            <MenuItem key={section.id} id={`account-settings-${section.id}-option`} value={section.id}>
              {section.label}
            </MenuItem>
          ))}
        </AppTextField>
        <Card component='nav' aria-label='หัวข้อการตั้งค่า' sx={{ display: { xs: 'none', md: 'block' }, p: 2 }}>
          <List disablePadding>
            {SECTIONS.map((section) => (
              <ListItem key={section.id} disablePadding>
                <ListItemButton
                  id={`account-settings-${section.id}-link`}
                  component={NextLink}
                  href={getSectionHref(section.id)}
                  replace
                  scroll={false}
                  selected={section.id === activeId}
                  aria-current={section.id === activeId ? 'page' : undefined}
                  sx={{ px: 3, borderRadius: SHAPE_TOKENS.control }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>{section.icon}</ListItemIcon>
                  <ListItemText primary={section.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 8, lg: 9 }}>
        <Card>
          <Suspense fallback={<SectionSkeleton />}>{SECTION_CONTENT[activeId]}</Suspense>
        </Card>
      </Grid>
    </Grid>
  );
};

/** The active section comes from the URL, which Next only knows in the browser, hence the boundary. */
const AccountSettingsPage = () => (
  <Suspense
    fallback={
      <Card>
        <SectionSkeleton />
      </Card>
    }
  >
    <AccountSettings />
  </Suspense>
);

export default AccountSettingsPage;
