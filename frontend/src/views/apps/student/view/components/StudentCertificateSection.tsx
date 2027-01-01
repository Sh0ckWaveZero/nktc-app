'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { DetailSection } from '@/@core/components/detail-page';
import { AlertCircleOutline, FileDownloadOutline, Trophy } from '@/@core/components/icon/lucide';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import { apiConfig } from '@/configs/api';
import type { StudentTrophyOverview } from '@/types/apps/studentTypes';

import type { CertificateAccount } from '../useCertificateDownload';
import useCertificateDownload from '../useCertificateDownload';
import CertificatePreviewDialog from './CertificatePreviewDialog';

interface StudentCertificateSectionProps {
  account: CertificateAccount;
  trophyOverview: StudentTrophyOverview;
}

const CERTIFICATE_LOAD_ERROR_MESSAGE = 'โหลดเกียรติบัตรไม่สำเร็จ';

/** ส่วนเกียรติบัตรความประพฤติดี พร้อมปุ่มดาวน์โหลดและพรีวิว PDF บนเดสก์ท็อป */
const StudentCertificateSection = ({ account, trophyOverview }: StudentCertificateSectionProps) => {
  const { isLoading, isDownloadReady, isPreparing, hasError, open, pdfData, handleClose, handleDownload } =
    useCertificateDownload(account);

  return (
    <DetailSection
      id='student-certificate-section'
      icon={<Trophy />}
      color='warning'
      title={`เกียรติบัตรความประพฤติดี ปีการศึกษา ${apiConfig.educationYears}`}
      description={`คะแนนความประพฤติดี ${trophyOverview.netScore} คะแนน`}
      actions={
        <Button
          id='download-certificate-button'
          variant='contained'
          size='small'
          disableElevation
          startIcon={<FileDownloadOutline />}
          disabled={isLoading || !isDownloadReady || isPreparing}
          onClick={handleDownload}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          ดาวน์โหลดเกียรติบัตร
        </Button>
      }
    >
      {hasError ? (
        <Stack sx={{ py: 5, alignItems: 'center', textAlign: 'center', gap: 1.5 }}>
          <Box
            aria-hidden='true'
            sx={(theme) => ({
              width: 44,
              height: 44,
              borderRadius: SHAPE_TOKENS.circle,
              display: 'grid',
              placeItems: 'center',
              backgroundColor: DESIGN_COLORS.softStatus.error.light[0],
              color: DESIGN_COLORS.softStatus.error.light[1],
              ...theme.applyStyles('dark', {
                backgroundColor: DESIGN_COLORS.softStatus.error.dark[0],
                color: DESIGN_COLORS.softStatus.error.dark[1],
              }),
            })}
          >
            <AlertCircleOutline fontSize={22} />
          </Box>
          <Typography variant='body2' sx={{ color: 'error.text', fontWeight: 500 }}>
            {CERTIFICATE_LOAD_ERROR_MESSAGE}
          </Typography>
        </Stack>
      ) : (
        <Box
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: SHAPE_TOKENS.surface,
            border: 1,
            borderColor: 'divider',
            borderLeft: 4,
            borderLeftColor: 'warning.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            columnGap: 4,
            bgcolor: 'customColors.tableHeaderBg',
          }}
        >
          <Stack spacing={1.5} sx={{ minWidth: 0, alignItems: 'flex-start' }}>
            <StatusBadge compact tone='warning' label='มีสิทธิ์รับเกียรติบัตร' />
            <Typography variant='body2' sx={{ fontWeight: 500 }}>
              นักเรียนมีสิทธิ์รับเกียรติบัตรความประพฤติดี ปีการศึกษา {apiConfig.educationYears}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              สะสม {trophyOverview.totalTrophy.toLocaleString('th-TH')} โล่ ดาวน์โหลดเป็นไฟล์ PDF
            </Typography>
          </Stack>
          <Box
            component='img'
            src='/images/misc/trophy.png'
            alt=''
            sx={{ height: 88, flexShrink: 0, display: { xs: 'none', sm: 'block' } }}
          />
        </Box>
      )}
      <CertificatePreviewDialog open={open} pdfData={pdfData} onClose={handleClose} />
    </DetailSection>
  );
};

export default StudentCertificateSection;
