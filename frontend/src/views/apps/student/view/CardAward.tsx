import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import React, { useState } from 'react';

import Button from '@mui/material/Button';
// ** MUI Imports
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CloseIcon from '@mui/icons-material/Close';
import Icon from '@/@core/components/icon';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { apiConfig } from '@/configs/api';
import generateCertificatePdf from '@/utils/generateCertificatePdf';
import { styled } from '@mui/material/styles';
import useGetPDF from '@/hooks/useGetPDF';

type PropsTypes = {
  trophyOverview: any;
  account: { title: string; firstName: string; lastName: string };
};

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));

function BootstrapDialogTitle(props: DialogTitleProps) {
  const { children, onClose, ...other } = props;

  return (
    <DialogTitle sx={{ m: 0, p: 2 }} {...other}>
      {children}
      {onClose ? (
        <IconButton
          aria-label='close'
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      ) : null}
    </DialogTitle>
  );
}

export interface DialogTitleProps {
  id: string;
  children?: React.ReactNode;
  onClose: () => void;
}

const CardAward = ({ trophyOverview, account }: PropsTypes) => {
  // ** Hook
  const [open, setOpen] = useState(false);
  const [pdfData, setPdfData] = useState<any | null>(null);
  const certsUrl = apiConfig.staticsEndpoint(`/goodness-individual/certs/${apiConfig.educationYears}`);
  const { PDF, isLoading } = useGetPDF(certsUrl);

  const handleClose = () => {
    setOpen(false);
  };

  const handleDownload = async () => {
    const modifiedPdf = await generateCertificatePdf(PDF, { account });
    const pdfBlob = new Blob([modifiedPdf as any], { type: 'application/pdf' });
    const pdfUrl = URL.createObjectURL(pdfBlob);

    if (window.innerWidth < 768) {
      downloadPdf(pdfUrl);
    } else {
      // Display PDF on desktop devices
      setOpen(true);
      setPdfData(pdfUrl);
    }
  };

  const downloadPdf = (pdfUrl: string) => {
    const fullName = `${account.firstName}_${account.lastName}`;
    const fileName = `เกียรติบัตรความประพฤติดี_${fullName}.pdf`;

    const linkElement = document.createElement('a');
    linkElement.href = pdfUrl;
    linkElement.download = fileName;

    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
  };

  return (
    <React.Fragment>
      <Card>
        <CardContent>
          <Typography variant='h6'>เกียรติบัตรความประพฤติดี ปีการศึกษา {apiConfig.educationYears}</Typography>
          <Typography variant='body2' sx={{ mt: 1, mb: 4 }}>
            คะแนนความประพฤติดี {trophyOverview?.goodScore - trophyOverview?.badScore} คะแนน
          </Typography>
          <Button
            id='download-certificate-button'
            variant='contained'
            startIcon={<Icon icon={'tabler:file-download'} />}
            disabled={isLoading}
            onClick={handleDownload}
          >
            ดาวน์โหลดเกียรติบัตร
          </Button>
        </CardContent>
      </Card>

      <BootstrapDialog
        fullWidth
        maxWidth={'xl'}
        sx={{ '& .MuiDialog-paper': { width: '100%', height: '100%' } }}
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
      >
        <BootstrapDialogTitle id='customized-dialog-title' onClose={handleClose}>
          เกียรติบัตรความประพฤติดี
        </BootstrapDialogTitle>
        <DialogContent>
          {pdfData && (
            <embed
              src={pdfData}
              type='application/pdf'
              aria-label='ตัวอย่างเกียรติบัตรความประพฤติดี'
              width='100%'
              height='100%'
              style={{
                borderRadius: '5px',
              }}
            />
          )}
        </DialogContent>
      </BootstrapDialog>
    </React.Fragment>
  );
};

export default CardAward;
