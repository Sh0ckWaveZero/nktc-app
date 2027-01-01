'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

import { apiConfig } from '@/configs/api';
import { FileDownloadOutline } from '@/@core/components/icon/lucide';

import type { CertificateAccount } from './useCertificateDownload';
import type { StudentTrophyOverview } from '@/types/apps/studentTypes';

import CertificatePreviewDialog from './components/CertificatePreviewDialog';
import useCertificateDownload from './useCertificateDownload';

interface CardAwardProps {
  trophyOverview: StudentTrophyOverview;
  account: CertificateAccount;
}

/** การ์ดเกียรติบัตรความประพฤติดี มีปุ่มดาวน์โหลดและพรีวิว PDF บนเดสก์ท็อป */
const CardAward = ({ trophyOverview, account }: CardAwardProps) => {
  const { isLoading, open, pdfData, handleClose, handleDownload } = useCertificateDownload(account);

  return (
    <>
      <Card sx={{ position: 'relative' }}>
        <CardContent sx={{ pr: { xs: 28, sm: 36 } }}>
          <Typography variant='h6' component='h2'>
            เกียรติบัตรความประพฤติดี ปีการศึกษา {apiConfig.educationYears}
          </Typography>
          <Typography variant='body2' sx={{ mt: 1, mb: 4 }}>
            คะแนนความประพฤติดี {trophyOverview.netScore} คะแนน
          </Typography>
          <Button
            id='download-certificate-button'
            variant='contained'
            startIcon={<FileDownloadOutline />}
            disabled={isLoading}
            onClick={handleDownload}
          >
            ดาวน์โหลดเกียรติบัตร
          </Button>
        </CardContent>
        <Box
          component='img'
          src='/images/misc/trophy.png'
          alt=''
          sx={{ position: 'absolute', right: { xs: 16, sm: 28 }, bottom: 16, height: { xs: 88, sm: 116 } }}
        />
      </Card>
      <CertificatePreviewDialog open={open} pdfData={pdfData} onClose={handleClose} />
    </>
  );
};

export default CardAward;
