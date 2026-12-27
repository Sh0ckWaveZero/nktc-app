'use client';

import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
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

type StudentDetail = ReturnType<typeof useStudent>['data'];

const getStudentInfoRows = (student: StudentDetail): StudentInfoRow[] => {
  const account = student?.user?.account;
  const rows: StudentInfoRow[] = [
    { label: 'ระดับชั้น', value: student?.level?.levelFullName },
    { label: 'สาขาวิชา', value: student?.program?.name },
    { label: 'เบอร์โทรศัพท์', value: account?.phone },
    { label: 'วันเกิด', value: formatVisitDate(account?.birthDate ?? null) },
    { label: 'ที่อยู่', value: formatStudentAddress(account) },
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
    <Grid container spacing={{ xs: 2, sm: 2.5 }}>
      {error ? (
        <Grid size={12}>
          <Alert severity='warning' id='visit-detail-error-alert'>
            {getErrorMessage(error)}
          </Alert>
        </Grid>
      ) : null}
      {showStudentInfo ? (
        <Grid size={{ xs: 12, sm: visitMapData ? 6 : 12 }}>
          <VisitStudentInfoSection rows={studentInfoRows} isLoading={isLoading} isNarrow={Boolean(visitMapData)} />
        </Grid>
      ) : null}
      {visitMapData ? (
        <Grid size={{ xs: 12, sm: showStudentInfo ? 6 : 12 }}>
          <VisitDetailMapSection mapData={visitMapData} />
        </Grid>
      ) : null}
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
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: 'var(--shape-surface, 8px)',
            m: { xs: 0, sm: 2 },
            maxHeight: { xs: '100dvh', sm: 'calc(100dvh - 32px)' },
          },
        }}
      >
        <VisitDetailHeader
          row={row}
          studentFullName={getStudentFullName(student, row)}
          studentAvatar={student?.user?.account?.avatar ?? undefined}
          classroomName={student?.classroom?.name || row?.classroomName}
          isRecorded={isRecorded}
          onClose={onClose}
        />

        <DialogContent id='visit-detail-dialog-content' sx={{ p: { xs: 2, sm: 3 }, bgcolor: 'background.default' }}>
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

        <DialogActions
          id='visit-detail-dialog-actions'
          sx={{
            px: { xs: 2.5, sm: 3.5 },
            pt: 2,
            pb: 3,
          }}
        >
          <Stack direction='row' spacing={1.5} sx={{ justifyContent: 'flex-end', width: '100%', py: 2 }}>
            {!isRecorded && onRecord ? (
              <Button
                id='visit-detail-record-button'
                variant='contained'
                color='primary'
                onClick={onRecord}
                sx={{ width: { xs: 160, sm: 190 }, py: 1.2 }}
              >
                บันทึกเยี่ยมบ้าน
              </Button>
            ) : null}
            <Button
              id='visit-detail-close-button'
              variant='outlined'
              onClick={onClose}
              sx={{ width: { xs: 160, sm: 190 }, py: 1.2 }}
            >
              ปิด
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>

      <VisitImageLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
    </>
  );
};

export default VisitDetailDialog;
