'use client';

import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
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
    { label: 'ระดับชั้น', value: student?.level?.levelFullName },
    { label: 'สาขาวิชา', value: student?.program?.name },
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
  student: StudentDetail;
  error: unknown;
  isLoading: boolean;
  onOpenImage: (src: string) => void;
}

const VisitDetailContent = ({ row, student, error, isLoading, onOpenImage }: VisitDetailContentProps) => {
  const visitMapData = getVisitMapData(row.visitDetail, row.visitMap);
  const studentInfoRows = getStudentInfoRows(student);
  const showStudentInfo = isLoading || studentInfoRows.length > 0;

  return (
    <Grid container spacing={6}>
      {error ? (
        <Grid size={12}>
          <Alert severity='warning' id='visit-detail-error-alert'>
            {getErrorMessage(error)}
          </Alert>
        </Grid>
      ) : null}
      {showStudentInfo ? (
        <Grid size={{ xs: 12, md: 6 }}>
          <VisitStudentInfoSection rows={studentInfoRows} isLoading={isLoading} />
        </Grid>
      ) : null}
      <Grid size={{ xs: 12, md: showStudentInfo ? 6 : 12 }}>
        <VisitDetailMapSection mapData={visitMapData} />
      </Grid>
      <Grid size={12}>
        <VisitDetailImagesSection rowId={row.id} images={row.images.filter(Boolean)} onOpenImage={onOpenImage} />
      </Grid>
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

  const isRecorded = row?.visitStatus === 'recorded';

  return (
    <>
      <Dialog
        id='visit-detail-dialog'
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth='md'
        aria-labelledby='visit-detail-dialog-title'
      >
        <VisitDetailHeader
          row={row}
          studentFullName={getStudentFullName(student, row)}
          studentAvatar={student?.user?.account?.avatar ?? undefined}
          classroomName={student?.classroom?.name || row?.classroomName}
          isRecorded={isRecorded}
          onClose={onClose}
        />

        <DialogContent id='visit-detail-dialog-content'>
          {row ? (
            <VisitDetailContent
              row={row}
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
