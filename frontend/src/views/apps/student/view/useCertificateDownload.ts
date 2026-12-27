'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import { apiConfig } from '@/configs/api';
import useGetPDF from '@/hooks/useGetPDF';
import generateCertificatePdf from '@/utils/generateCertificatePdf';

export interface CertificateAccount {
  title: string;
  firstName: string;
  lastName: string;
}

interface UseCertificateDownloadReturn {
  isLoading: boolean;
  isDownloadReady: boolean;
  isPreparing: boolean;
  hasError: boolean;
  open: boolean;
  pdfData: string | null;
  handleClose: () => void;
  handleDownload: () => Promise<void>;
}

const MOBILE_DOWNLOAD_MAX_WIDTH = 768;
const DOWNLOAD_ERROR_MESSAGE = 'ดาวน์โหลดเกียรติบัตรไม่สำเร็จ';

/** โหลดและเติมข้อมูลเกียรติบัตรความประพฤติดี เดสก์ท็อปเปิดพรีวิว มือถือดาวน์โหลดทันที */
const useCertificateDownload = (account: CertificateAccount): UseCertificateDownloadReturn => {
  const [open, setOpen] = useState(false);
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const pdfUrlRef = useRef<string | null>(null);
  const certsUrl = apiConfig.staticsEndpoint(`/goodness-individual/certs/${apiConfig.educationYears}`);
  const { PDF, isLoading, error } = useGetPDF(certsUrl);
  const isDownloadReady = Boolean(PDF) && !error;
  const hasError = Boolean(error);

  const revokePdfUrl = useCallback(() => {
    if (pdfUrlRef.current) {
      URL.revokeObjectURL(pdfUrlRef.current);
      pdfUrlRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      revokePdfUrl();
    },
    [revokePdfUrl],
  );

  const downloadPdf = (pdfUrl: string) => {
    const fileName = `เกียรติบัตรความประพฤติดี_${account.title}${account.firstName}_${account.lastName}.pdf`;
    const linkElement = document.createElement('a');
    linkElement.href = pdfUrl;
    linkElement.download = fileName;
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
  };

  const handleDownload = async () => {
    if (isPreparing) return;
    setIsPreparing(true);
    try {
      revokePdfUrl();
      const modifiedPdf = await generateCertificatePdf(PDF, { account });
      const pdfBlob = new Blob([new Uint8Array(modifiedPdf)], { type: 'application/pdf' });
      const pdfUrl = URL.createObjectURL(pdfBlob);
      pdfUrlRef.current = pdfUrl;

      if (window.innerWidth < MOBILE_DOWNLOAD_MAX_WIDTH) {
        downloadPdf(pdfUrl);
        pdfUrlRef.current = null;
        setTimeout(() => URL.revokeObjectURL(pdfUrl), 0);
        return;
      }
      setPdfData(pdfUrl);
      setOpen(true);
    } catch (caughtError) {
      console.error('Certificate download failed:', caughtError);
      toast.error(DOWNLOAD_ERROR_MESSAGE);
    } finally {
      setIsPreparing(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    revokePdfUrl();
  };

  return { isLoading, isDownloadReady, isPreparing, hasError, open, pdfData, handleClose, handleDownload };
};

export default useCertificateDownload;
