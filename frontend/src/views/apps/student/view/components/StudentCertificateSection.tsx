'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { apiConfig } from '@/configs/api';
import { DetailSection } from '@/@core/components/detail-page';
import { FileDownloadOutline, Trophy } from '@/@core/components/icon/lucide';

import type { CertificateAccount } from '../useCertificateDownload';
import type { StudentTrophyOverview } from '@/types/apps/studentTypes';

import CertificatePreviewDialog from './CertificatePreviewDialog';
import useCertificateDownload from '../useCertificateDownload';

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
        >
          ดาวน์โหลดเกียรติบัตร
        </Button>
      }
    >
      {hasError ? (
        <Typography variant='body2' sx={{ py: 4, textAlign: 'center', color: 'error.text' }}>
          {CERTIFICATE_LOAD_ERROR_MESSAGE}
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', columnGap: 3 }}>
          <Typography variant='body2' sx={{ minWidth: 0 }}>
            นักเรียนมีสิทธิ์รับเกียรติบัตรความประพฤติดี ปีการศึกษา {apiConfig.educationYears}
          </Typography>
          <Box
            component='img'
            src='/images/misc/trophy.png'
            alt=''
            sx={{ height: 96, flexShrink: 0, display: { xs: 'none', sm: 'block' } }}
          />
        </Box>
      )}
      <CertificatePreviewDialog open={open} pdfData={pdfData} onClose={handleClose} />
    </DetailSection>
  );
};

export default StudentCertificateSection;
