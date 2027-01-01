'use client';

import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import { visitDialogSlots } from './visit-dialog-layout';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import { type TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { useStudent } from '@/hooks/queries/useStudents';
import VisitDetailHeader from '@/views/apps/visit/list/components/VisitDetailHeader';
import VisitDetailImagesSection from '@/views/apps/visit/list/components/VisitDetailImagesSection';
import VisitDetailMapSection from '@/views/apps/visit/list/components/VisitDetailMapSection';
import VisitImageLightbox from '@/views/apps/visit/list/components/VisitImageLightbox';
import VisitStudentInfoSection, {
  type StudentInfoRow,
} from '@/views/apps/visit/list/components/VisitStudentInfoSection';
import { formatStudentAddress, formatVisitDate, getErrorMessage } from '@/views/apps/visit/list/visit-format';
import { getVisitMapData } from '@/views/apps/visit/list/visit-map';
import { PencilLine } from '@/@core/components/icon/lucide';

type StudentDetail = ReturnType<typeof useStudent>['data'];

const getStudentInfoRows = (student: StudentDetail): StudentInfoRow[] => {
  const account = student?.user?.account;
  const rows: StudentInfoRow[] = [
    {
      label: 'เบอร์โทรศัพท์',
      value: account?.phone ? (
        <Link id='visit-detail-phone-link' href={`tel:${account.phone}`}>
          {account.phone}
        </Link>
      ) : null,
    },
    { label: 'ที่อยู่', value: formatStudentAddress(account) },
    { label: 'วันเกิด', value: formatVisitDate(account?.birthDate ?? null) },
  ];
  return rows.filter(({ value }) => value && value !== '-');
};

const getStudentFullName = (student: StudentDetail, row: TeacherVisitStudentRow | null) => {
  if (!student) return row?.fullName ?? '-';
  const account = student.user.account;
  return `${account?.title ?? ''}${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim();
};

interface VisitDetailContentProps {
  row: TeacherVisitStudentRow;
  visitMapData: ReturnType<typeof getVisitMapData>;
  images: string[];
  student: StudentDetail;
  error: unknown;
  isLoading: boolean;
  onOpenImage: (src: string) => void;
}

const VisitDetailContent = ({
  row,
  visitMapData,
  images,
  student,
  error,
  isLoading,
  onOpenImage,
}: VisitDetailContentProps) => {
  const studentInfoRows = getStudentInfoRows(student);
  const showStudentInfo = isLoading || studentInfoRows.length > 0;

  return (
    <Grid container spacing={{ xs: 3, sm: 4 }}>
      {error ? (
        <Grid size={12}>
          <Alert severity='warning' id='visit-detail-error-alert'>
            {getErrorMessage(error)}
          </Alert>
        </Grid>
      ) : null}
      <Grid size={{ xs: 12, sm: 6 }}>
        <VisitDetailImagesSection key={row.id} rowId={row.id} images={images} onOpenImage={onOpenImage} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <VisitDetailMapSection mapData={visitMapData} />
      </Grid>
      {showStudentInfo ? (
        <Grid size={12}>
          <VisitStudentInfoSection rows={studentInfoRows} isLoading={isLoading} />
        </Grid>
      ) : null}
    </Grid>
  );
};

export interface VisitDetailDialogProps {
  open: boolean;
  row: TeacherVisitStudentRow | null;
  onClose: () => void;
  onRecord?: () => void;
}

const VisitDetailDialog = ({ open, row, onClose, onRecord }: VisitDetailDialogProps) => {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const { data: student, error, isLoading: isStudentLoading } = useStudent(open && row ? row.studentKey : '');

  const visitMapData = getVisitMapData(row?.visitDetail, row?.visitMap);
  const images = row?.images.filter(Boolean) ?? [];
  const isRecorded = row?.visitStatus === 'recorded';

  return (
    <>
      <Dialog
        id='visit-detail-dialog'
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth={images.length || visitMapData ? 'md' : 'sm'}
        scroll='paper'
        slotProps={visitDialogSlots}
        aria-labelledby='visit-detail-dialog-title'
      >
        <VisitDetailHeader
          row={row}
          studentFullName={getStudentFullName(student, row)}
          studentAvatar={student?.user?.account?.avatar ?? undefined}
          levelName={student?.level?.levelFullName ?? undefined}
          programName={student?.program?.name ?? undefined}
          classroomName={student?.classroom?.name || row?.classroomName}
          isRecorded={isRecorded}
          onClose={onClose}
        />

        <DialogContent dividers id='visit-detail-dialog-content' sx={{ py: 4 }}>
          {row ? (
            <VisitDetailContent
              row={row}
              visitMapData={visitMapData}
              images={images}
              student={student}
              error={error}
              isLoading={isStudentLoading}
              onOpenImage={setLightboxSrc}
            />
          ) : null}
        </DialogContent>

        <DialogActions id='visit-detail-dialog-actions'>
          <Button id='visit-detail-close-button' variant='outlined' color='inherit' onClick={onClose}>
            ปิด
          </Button>
          {onRecord ? (
            <Button
              startIcon={<PencilLine />}
              id='visit-detail-record-button'
              variant='contained'
              color='primary'
              onClick={onRecord}
            >
              {isRecorded ? 'แก้ไขบันทึก' : 'บันทึกเยี่ยมบ้าน'}
            </Button>
          ) : null}
        </DialogActions>
      </Dialog>

      <VisitImageLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
    </>
  );
};

export default VisitDetailDialog;
