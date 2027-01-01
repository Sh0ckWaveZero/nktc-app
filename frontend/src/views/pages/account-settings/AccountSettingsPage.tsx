'use client';

import { useLayoutEffect, useRef } from 'react';
import Grid from '@mui/material/Grid';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import type { ReactNode } from 'react';
import { Suspense } from 'react';

import { useSearchParams } from 'next/navigation';
import { lazy } from 'react';
import Box from '@mui/material/Box';
import SettingsTextField from './components/settings-text-field';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import List from '@mui/material/List';
import TabAccount from '@/views/pages/account-settings/TabAccount';
import TabSecurity from '@/views/pages/account-settings/TabSecurity';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import FormSkeleton from '@/@core/components/skeleton/form-skeleton';
import { isEmpty } from '@/@core/utils/utils';

import Typography from '@mui/material/Typography';
import { Palette, ShieldCheck, UserRound } from 'lucide-react';
import TabAppearance from '@/views/pages/account-settings/appearance/TabAppearance';

import { settingsBorders } from './settings-borders';

const TabTeacherAccount = lazy(() => import('@/views/pages/account-settings/TabTeacherAccount'));

const SECTIONS = [
  { id: 'account', label: 'ข้อมูลส่วนตัว', group: 'บัญชีของคุณ', icon: <UserRound /> },
  { id: 'security', label: 'บัญชีและความปลอดภัย', group: null, icon: <ShieldCheck /> },
  { id: 'appearance', label: 'รูปลักษณ์', group: 'การตั้งค่าส่วนบุคคล', icon: <Palette /> },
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
  const { user } = useAuth();
  const mustChangePassword = Boolean((user as { mustChangePassword?: boolean } | null)?.mustChangePassword);
  const indicatorRef = useRef<HTMLElement>(null);
  const handleSectionChange = (id: SectionId) => {
    if (mustChangePassword && id !== 'security') return;
    window.history.replaceState(null, '', getSectionHref(id));
  };
  const tab = useSearchParams().get('tab');
  const activeId: SectionId = mustChangePassword
    ? 'security'
    : SECTIONS.find((section) => section.id === tab)?.id ?? 'account';

  useLayoutEffect(() => {
    const indicator = indicatorRef.current;
    const list = indicator?.closest('ul');
    const selected = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !indicator || !selected) return;
    const alignIndicator = () => {
      if (!selected.offsetHeight) return;
      const top = selected.getBoundingClientRect().top - list.getBoundingClientRect().top;
      indicator.style.transform = `translateY(${top}px)`;
      indicator.style.height = `${selected.offsetHeight}px`;
    };
    alignIndicator();
    const observer = new window.ResizeObserver(alignIndicator);
    observer.observe(list);
    observer.observe(selected);
    return () => observer.disconnect();
  }, [activeId]);

  return (
    <Grid container spacing={{ xs: 4, md: 6 }} id='account-settings-page' sx={settingsBorders}>
      <Grid size={12}>
        <Typography component='h1' sx={{ fontSize: 23, fontWeight: 600 }}>
          ตั้งค่าบัญชี
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
          จัดการข้อมูลส่วนตัว ความปลอดภัย และรูปลักษณ์ของระบบ
        </Typography>
      </Grid>
      <Grid size={{ xs: 12, md: 'auto' }} sx={{ width: { md: 210 } }}>
        <Box sx={{ display: { md: 'none' } }}>
          <SettingsTextField
            id='account-settings-section-select'
            select
            label='หัวข้อ'
            value={activeId}
            disabled={mustChangePassword}
            onChange={(event) => handleSectionChange(event.target.value as SectionId)}
          >
            {SECTIONS.map((section) => (
              <MenuItem key={section.id} id={`account-settings-${section.id}-option`} value={section.id}>
                {section.label}
              </MenuItem>
            ))}
          </SettingsTextField>
        </Box>
        <Card
          component='nav'
          aria-label='หัวข้อการตั้งค่า'
          sx={{
            display: { xs: 'none', md: 'block' },
            p: 0,
            bgcolor: 'transparent',
            boxShadow: 'none',
            border: 0,
            overflow: 'visible',
          }}
        >
          <List disablePadding sx={{ position: 'relative' }}>
            <Box
              component='li'
              aria-hidden
              sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', listStyle: 'none' }}
            >
              <Box
                ref={indicatorRef}
                component='span'
                aria-hidden
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  visibility: 'hidden',
                  '&[style]': { visibility: 'visible' },
                  bgcolor: 'background.paper',
                  border: 1,
                  borderColor: 'var(--settings-divider)',
                  borderRadius: 'var(--settings-control-radius)',
                  '@media (prefers-reduced-motion: no-preference)': {
                    transition: 'transform 220ms cubic-bezier(0.22, 0.61, 0.36, 1)',
                  },
                }}
              />
            </Box>
            {SECTIONS.map((section) => (
              <ListItem key={section.id} disablePadding sx={{ display: 'block' }}>
                {section.group && (
                  <Typography
                    component='div'
                    variant='caption'
                    color='text.secondary'
                    sx={{
                      px: '9px',
                      mb: 1,
                      mt: section === SECTIONS[0] ? 0 : 5,
                      fontSize: 12,
                      lineHeight: '18px',
                      fontWeight: 500,
                      color: 'text.secondary',
                    }}
                  >
                    {section.group}
                  </Typography>
                )}
                <ListItemButton
                  id={`account-settings-${section.id}-link`}
                  component='a'
                  href={getSectionHref(section.id)}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                    event.preventDefault();
                    handleSectionChange(section.id);
                  }}
                  selected={section.id === activeId}
                  disabled={mustChangePassword && section.id !== 'security'}
                  aria-current={section.id === activeId ? 'page' : undefined}
                  sx={{
                    px: 2,
                    py: 0,
                    minHeight: 34,

                    border: 1,
                    borderColor: 'transparent',
                    color: 'text.secondary',
                    '&.Mui-selected, &.Mui-selected:hover': {
                      bgcolor: 'transparent',
                      color: 'text.primary',
                      '& .MuiListItemIcon-root': {
                        color: 'primary.main',
                      },
                    },
                    borderRadius: 'var(--settings-control-radius)',
                  }}
                >
                  <ListItemIcon
                    sx={{ minWidth: 26, color: 'inherit', '& svg': { width: 16, height: 16, strokeWidth: 1.9 } }}
                  >
                    {section.icon}
                  </ListItemIcon>
                  <ListItemText
                    sx={{ my: 0 }}
                    slotProps={{
                      primary: {
                        sx: {
                          color: 'inherit',
                          fontSize: 14,
                          lineHeight: '20px',
                          fontWeight: section.id === activeId ? 500 : 400,
                        },
                      },
                    }}
                    primary={section.label}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 'grow' }}>
        {activeId !== 'appearance' ? (
          <Suspense fallback={<SectionSkeleton />}>{SECTION_CONTENT[activeId]}</Suspense>
        ) : (
          <Card
            sx={{
              border: 1,
              borderColor: 'var(--settings-divider)',
              boxShadow: 'none',
              borderRadius: 'var(--settings-surface-radius)',
            }}
          >
            <Suspense fallback={<SectionSkeleton />}>{SECTION_CONTENT[activeId]}</Suspense>
          </Card>
        )}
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
