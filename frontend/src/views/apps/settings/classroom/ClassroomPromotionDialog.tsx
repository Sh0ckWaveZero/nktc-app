'use client';

import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  List,
  ListItem,
  ListItemText,
  Typography,
} from '@mui/material';

import { AppTextField } from '@/@core/components/form';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { ArrowUp } from '@/@core/components/icon/lucide';

interface StudentPromotionDialogProps {
  open: boolean;
  classrooms: any[];
  promoteSource: any | null;
  promoteTarget: any | null;
  promotePreview: any | null;
  isLoadingPreview: boolean;
  isPromoting: boolean;
  onSourceChange: (value: any) => void;
  onTargetChange: (value: any) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

const ClassroomPromotionDialog = ({
  open,
  classrooms,
  promoteSource,
  promoteTarget,
  promotePreview,
  isLoadingPreview,
  isPromoting,
  onSourceChange,
  onTargetChange,
  onConfirm,
  onCancel,
}: StudentPromotionDialogProps) => {
  return (
    <Dialog id='promote-students-dialog' open={open} fullWidth maxWidth='sm' aria-labelledby='promotion-dialog-title'>
      <AppDialogTitle
        id='promotion-dialog-title'
        title='เลื่อนชั้นนักเรียน'
        description='นักเรียนทุกคนในห้องเรียนต้นทาง (ยกเว้นที่จบการศึกษาแล้ว) จะถูกย้ายไปยังห้องเรียนปลายทาง'
        isCloseDisabled={isPromoting}
        onClose={onCancel}
        closeId='promotion-dialog-close'
      />
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Autocomplete
              id='promote-source-classroom'
              options={classrooms.filter((c) => c.id !== promoteTarget?.id)}
              getOptionLabel={(option) => option?.name ?? option?.classroomId ?? ''}
              value={promoteSource}
              onChange={(_, value) => onSourceChange(value)}
              disabled={isPromoting}
              renderInput={(params) => <AppTextField {...params} label='ห้องเรียนต้นทาง' placeholder='พิมพ์เพื่อค้นหา...' />}
              isOptionEqualToValue={(option, value) => option?.id === value?.id}
              noOptionsText='ไม่พบห้องเรียน'
            />

            {promoteSource && (
              <Box>
                {isLoadingPreview ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1 }}>
                    <CircularProgress size={16} />
                    <Typography
                      variant='body2'
                      sx={{
                        color: 'text.secondary',
                      }}
                    >
                      กำลังโหลดรายชื่อ...
                    </Typography>
                  </Box>
                ) : promotePreview?.total === 0 ? (
                  <Alert severity='warning'>ไม่มีนักเรียนในห้องเรียนนี้ที่จะเลื่อนชั้นได้</Alert>
                ) : promotePreview && promotePreview.total > 0 ? (
                  <Box>
                    <Typography variant='subtitle2' sx={{ mb: 1.5 }}>
                      นักเรียนที่จะเลื่อนชั้น {promotePreview.total} คน
                    </Typography>
                    <Box
                      sx={{
                        maxHeight: 180,
                        overflowY: 'auto',
                        border: (theme) => `1px solid ${theme.palette.divider}`,
                        borderRadius: 'var(--shape-surface, 8px)',
                      }}
                    >
                      <List disablePadding dense>
                        {promotePreview.students.map((student: any, index: number) => (
                          <ListItem
                            key={student.id}
                            divider={index < promotePreview.students.length - 1}
                            sx={{ py: 0.75, px: 2 }}
                          >
                            <ListItemText
                              primary={student.name}
                              secondary={student.studentId ?? '-'}
                              slotProps={{
                                primary: { variant: 'body2', sx: { fontWeight: 500 } },
                                secondary: { variant: 'caption' },
                              }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  </Box>
                ) : null}
              </Box>
            )}
          </Box>

          <Autocomplete
            id='promote-target-classroom'
            options={classrooms.filter((c) => c.id !== promoteSource?.id)}
            getOptionLabel={(option) => option?.name ?? option?.classroomId ?? ''}
            value={promoteTarget}
            onChange={(_, value) => onTargetChange(value)}
            disabled={isPromoting || !promoteSource || promotePreview?.total === 0}
            renderInput={(params) => <AppTextField {...params} label='ห้องเรียนปลายทาง' placeholder='พิมพ์เพื่อค้นหา...' />}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            noOptionsText='ไม่พบห้องเรียน'
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          variant='outlined'
          color='inherit'
          onClick={onCancel}
          disabled={isPromoting}
          id='promotion-dialog-cancel'
        >
          ยกเลิก
        </Button>
        <Button
          startIcon={<ArrowUp />}
          variant='contained'
          color='primary'
          onClick={onConfirm}
          disabled={!promoteSource || !promoteTarget || isPromoting || promotePreview?.total === 0}
          id='promotion-dialog-confirm'
        >
          {isPromoting ? 'กำลังเลื่อนชั้น...' : 'ยืนยันเลื่อนชั้น'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ClassroomPromotionDialog;
