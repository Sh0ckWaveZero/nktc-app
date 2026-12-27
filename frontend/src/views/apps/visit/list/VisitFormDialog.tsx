'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Grid from '@mui/material/Grid';
import { toast } from 'react-toastify';
import { type TeacherVisitStudentRow, useCreateVisit, useUpdateVisit } from '@/hooks/queries/useVisits';
import VisitFormActions from '@/views/apps/visit/list/components/VisitFormActions';
import VisitFormHeader from '@/views/apps/visit/list/components/VisitFormHeader';
import VisitImageFields from '@/views/apps/visit/list/components/VisitImageFields';
import VisitMapFields from '@/views/apps/visit/list/components/VisitMapFields';
import { useVisitImages } from '@/views/apps/visit/list/hooks/useVisitImages';
import {
  buildVisitPayload,
  getInitialVisitFormValues,
  visitSchema,
  type VisitFormValues,
} from '@/views/apps/visit/list/visit-form';
import { getErrorMessage } from '@/views/apps/visit/list/visit-format';
import { getVisitMapData } from '@/views/apps/visit/list/visit-map';

export interface VisitFormDialogProps {
  open: boolean;
  /** Read once on mount. Give the dialog a new `key` each time it is opened. */
  row: TeacherVisitStudentRow | null;
  onClose: () => void;
}

const VisitFormDialog = ({ open, row, onClose }: VisitFormDialogProps) => {
  const [mapError, setMapError] = useState('');
  const [dialogError, setDialogError] = useState('');

  const form = useForm<VisitFormValues>({
    resolver: zodResolver(visitSchema),
    mode: 'onChange',
    defaultValues: getInitialVisitFormValues(row),
  });
  const { errors, isValid } = form.formState;
  const [images, visitDate] = useWatch({ control: form.control, name: ['images', 'visitDate'] });
  const { resizingSlots, addImage, removeImage } = useVisitImages(form);

  const createVisit = useCreateVisit();
  const updateVisit = useUpdateVisit();
  const isSaving = createVisit.isPending || updateVisit.isPending;

  const onSubmit = async (data: VisitFormValues) => {
    if (!row) return;
    setDialogError('');
    const payload = buildVisitPayload(row, data);
    if (!payload) {
      const message = 'กรุณาวางลิงก์ Google Maps หรือกรอกพิกัดรูปแบบ lat,lng';
      setDialogError(message);
      setMapError(message);
      return;
    }
    try {
      if (row.visitId) {
        await updateVisit.mutateAsync({ visitId: row.visitId, params: payload });
      } else {
        await createVisit.mutateAsync(payload);
      }
      toast.success(row.visitId ? 'อัปเดตข้อมูลเยี่ยมบ้านสำเร็จ' : 'บันทึกข้อมูลเยี่ยมบ้านสำเร็จ');
      onClose();
    } catch (error) {
      const message = getErrorMessage(error);
      setDialogError(message);
      toast.error(message);
    }
  };

  return (
    <Dialog
      id='visit-record-dialog'
      open={open}
      onClose={(_, reason) => {
        if (reason === 'backdropClick' || isSaving) return;
        onClose();
      }}
      fullWidth
      maxWidth='lg'
      aria-labelledby='visit-record-dialog-title'
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 'var(--shape-surface, 8px)',
          m: { xs: 0, sm: 2 },
          maxHeight: { xs: '100dvh', sm: 'calc(100dvh - 32px)' },
        },
      }}
    >
      <VisitFormHeader row={row} visitDate={visitDate} isSaving={isSaving} onClose={onClose} />

      <DialogContent id='visit-record-dialog-content' sx={{ p: { xs: 2, sm: 3 }, bgcolor: 'background.default' }}>
        {row ? (
          <Grid container spacing={3}>
            {dialogError ? (
              <Grid size={12}>
                <Alert severity='error' id='visit-record-dialog-error'>
                  {dialogError}
                </Alert>
              </Grid>
            ) : null}
            <Grid size={12}>
              <VisitMapFields
                form={form}
                initialMapData={getVisitMapData(row.visitDetail, row.visitMap)}
                mapError={mapError}
                onMapErrorChange={setMapError}
              />
            </Grid>
            <Grid size={12}>
              <VisitImageFields
                images={images}
                resizingSlots={resizingSlots}
                isSaving={isSaving}
                errorMessage={errors.images?.message}
                onAddImage={(file) => void addImage(file)}
                onRemoveImage={removeImage}
              />
            </Grid>
          </Grid>
        ) : null}
      </DialogContent>

      <VisitFormActions
        isEditing={Boolean(row?.visitId)}
        isSaving={isSaving}
        isSaveDisabled={isSaving || resizingSlots.size > 0 || !isValid}
        onClose={onClose}
        onSave={() => void form.handleSubmit(onSubmit)()}
      />
    </Dialog>
  );
};

export default VisitFormDialog;
