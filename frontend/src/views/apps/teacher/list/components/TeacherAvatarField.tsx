import { useId, useState, type ChangeEvent } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { DeleteOutline, UploadOutline } from '@/@core/components/icon/lucide';
import { getInitials } from '@/@core/utils/get-initials';
import useImageQuery from '@/hooks/useImageQuery';

interface TeacherAvatarFieldProps {
  /** Path หรือ URL รูปเดิมที่บันทึกไว้ */
  savedAvatar?: string | null;
  /** ค่าใหม่ที่ผู้ใช้เลือก (data URL) หรือ `null` เมื่อกดลบรูป หรือ `undefined` เมื่อยังไม่แก้ */
  pendingAvatar?: string | null;
  /** ชื่อเต็มสำหรับแสดงตัวอักษรย่อเมื่อไม่มีรูป */
  displayName?: string;
  isCompressing?: boolean;
  disabled?: boolean;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}

const resolveAvatarCandidate = ({
  savedAvatar,
  pendingAvatar,
  resolvedSavedAvatar,
  isSavedAvatarLoading,
  savedAvatarError,
}: {
  savedAvatar?: string | null;
  pendingAvatar?: string | null;
  resolvedSavedAvatar: string | null | undefined;
  isSavedAvatarLoading: boolean;
  savedAvatarError: unknown;
}): string | null => {
  if (pendingAvatar === null) return null;
  if (pendingAvatar !== undefined) return pendingAvatar;
  if (savedAvatar && !isSavedAvatarLoading && !savedAvatarError) {
    return resolvedSavedAvatar ?? null;
  }
  return null;
};

const AvatarActionButtons = ({
  inputId,
  hasPhoto,
  isBusy,
  isCompressing,
  onInputChange,
  onRemove,
}: {
  inputId: string;
  hasPhoto: boolean;
  isBusy: boolean;
  isCompressing: boolean;
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}) => {
  const uploadLabel = isCompressing ? 'กำลังย่อรูป' : hasPhoto ? 'เปลี่ยนรูป' : 'อัปโหลดรูป';
  return (
    <Stack direction='row' spacing={1.5} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
      <Button
        component='label'
        htmlFor={inputId}
        size='small'
        variant='outlined'
        color='inherit'
        disabled={isBusy}
        startIcon={isCompressing ? <CircularProgress size={14} color='inherit' /> : <UploadOutline size={15} />}
        sx={{ bgcolor: 'background.paper', borderColor: 'divider' }}
      >
        {uploadLabel}
        <input
          hidden
          id={inputId}
          type='file'
          accept='image/png, image/jpeg, image/webp'
          disabled={isBusy}
          onChange={onInputChange}
        />
      </Button>
      {hasPhoto && (
        <Button
          type='button'
          size='small'
          variant='text'
          color='error'
          disabled={isBusy}
          startIcon={<DeleteOutline size={15} />}
          onClick={onRemove}
        >
          ลบรูป
        </Button>
      )}
    </Stack>
  );
};

/** ช่องอัปโหลดและลบรูปโปรไฟล์ครู ใช้ร่วมกันระหว่างหน้าต่างเพิ่มและแก้ไข */
const TeacherAvatarField = ({
  savedAvatar,
  pendingAvatar,
  displayName = '',
  isCompressing = false,
  disabled = false,
  onFileChange,
  onRemove,
}: TeacherAvatarFieldProps) => {
  const inputId = useId();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const queryUrl = pendingAvatar === undefined && savedAvatar ? savedAvatar : '';
  const { image: resolvedSavedAvatar, isLoading: isSavedAvatarLoading, error: savedAvatarError } =
    useImageQuery(queryUrl);

  const candidateSrc = resolveAvatarCandidate({
    savedAvatar,
    pendingAvatar,
    resolvedSavedAvatar,
    isSavedAvatarLoading,
    savedAvatarError,
  });
  const displaySrc = candidateSrc && candidateSrc !== failedSrc ? candidateSrc : undefined;
  const hasPhoto = Boolean(pendingAvatar) || (pendingAvatar === undefined && Boolean(savedAvatar));
  const initials = getInitials(displayName.trim()) || 'ครู';
  const isBusy = disabled || isCompressing;

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    onFileChange(event);
    event.target.value = '';
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 3,
        p: 3,
        borderRadius: 'var(--shape-surface, 8px)',
        border: 1,
        borderColor: 'divider',
        bgcolor: 'customColors.tableHeaderBg',
      }}
    >
      <Avatar
        src={displaySrc}
        alt='รูปโปรไฟล์ครู'
        sx={(theme) => ({
          width: 64,
          height: 64,
          flexShrink: 0,
          fontSize: '1.125rem',
          fontWeight: 600,
          border: 2,
          borderColor: 'background.paper',
          boxShadow: `0 0 0 1px ${theme.palette.divider}`,
          bgcolor: theme.palette.action.selected,
          color: theme.palette.primary.main,
        })}
        slotProps={{ img: { onError: () => setFailedSrc(candidateSrc) } }}
      >
        {initials}
      </Avatar>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
          รูปโปรไฟล์
        </Typography>
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1.5 }}>
          PNG, JPG หรือ WebP
        </Typography>
        <AvatarActionButtons
          inputId={inputId}
          hasPhoto={hasPhoto}
          isBusy={isBusy}
          isCompressing={isCompressing}
          onInputChange={handleInputChange}
          onRemove={onRemove}
        />
      </Box>
    </Box>
  );
};

export default TeacherAvatarField;
