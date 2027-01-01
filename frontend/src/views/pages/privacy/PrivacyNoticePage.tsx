'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { ArrowLeft } from 'lucide-react';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { usePrivacyPolicy } from '@/hooks/queries/usePrivacy';
import {
  PrivacyContact,
  PrivacyCookies,
  PrivacyHero,
  PrivacyHighlights,
  PrivacyPurposes,
  PrivacyRetention,
  PrivacyRights,
  PrivacySecurity,
} from './privacy-sections';

const PrivacyNoticeSkeleton = () => (
  <Stack role='status' aria-label='กำลังโหลดนโยบายความเป็นส่วนตัว' sx={{ gap: 3 }}>
    <Skeleton variant='rounded' height={140} />
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
      <Skeleton variant='rounded' height={120} />
      <Skeleton variant='rounded' height={120} />
      <Skeleton variant='rounded' height={120} />
    </Box>
    <Skeleton variant='rounded' height={220} />
  </Stack>
);

const PrivacyNoticePage = () => {
  const { data: policy, isLoading } = usePrivacyPolicy();

  return (
    <Box
      id='privacy-notice-page'
      sx={{
        minHeight: '100dvh',
        py: { xs: 3, md: 6 },
        px: { xs: 2, sm: 4 },
        bgcolor: 'background.default',
      }}
    >
      <Stack sx={{ maxWidth: 980, mx: 'auto', gap: { xs: 3, md: 4 } }}>
        <Stack
          direction='row'
          sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}
        >
          <Button
            id='privacy-back-to-login'
            component={NextLink}
            href='/login'
            variant='outlined'
            size='small'
            startIcon={<ArrowLeft size={16} />}
          >
            กลับหน้าเข้าสู่ระบบ
          </Button>
          {policy?.policyVersion && <StatusBadge tone='info' label={`ฉบับวันที่ ${policy.policyVersion}`} />}
        </Stack>

        {isLoading ? (
          <PrivacyNoticeSkeleton />
        ) : (
          <>
            <PrivacyHero policy={policy} />
            <PrivacyHighlights />
            <PrivacyPurposes policy={policy} />
            <PrivacySecurity />
            <PrivacyRights />
            <PrivacyRetention policy={policy} />
            <PrivacyCookies policy={policy} />
            <PrivacyContact policy={policy} />
          </>
        )}
      </Stack>
    </Box>
  );
};

export default PrivacyNoticePage;
