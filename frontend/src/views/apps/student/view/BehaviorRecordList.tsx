import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import DialogContent from '@mui/material/DialogContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';

import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { DeleteOutline, ImageOutline } from '@/@core/components/icon/lucide';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import useImageQuery from '@/hooks/useImageQuery';

export interface BehaviorRecord {
  id: string;
  detail?: string | null;
  score?: number | null;
  date?: string | null;
  image?: string | null;
  canDelete?: boolean;
}

interface BehaviorRecordListProps {
  idPrefix: 'goodness' | 'badness';
  /** ชื่อประเภทบันทึก เช่น "ความดี" ใช้ประกอบหัวข้อและข้อความทุกจุด */
  subject: string;
  tone: 'success' | 'error';
  records: BehaviorRecord[];
  studentLabel?: string;
  onDeleted?: (id: string) => void;
  embedded: boolean;
  /** ปุ่มปิดของ dialog ที่ครอบอยู่ */
  onClose?: () => void;
}

const THUMBNAIL_SIZE = 56;
const THUMBNAIL_SX = {
  width: THUMBNAIL_SIZE,
  height: THUMBNAIL_SIZE,
  flexShrink: 0,
  borderRadius: SHAPE_TOKENS.control,
  border: 1,
  borderColor: 'divider',
} as const;

const dateFormatter = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
});
// Some runtimes add "น." to a Thai time and some do not, so the time is formatted without a locale suffix.
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
});

const formatRecordDate = (value?: string | null) => {
  const date = value ? new Date(value) : null;

  return date && !Number.isNaN(date.getTime())
    ? `${dateFormatter.format(date)} เวลา ${timeFormatter.format(date)} น.`
    : 'ไม่ระบุวันที่';
};

const getTime = ({ date }: BehaviorRecord) => (date ? new Date(date).getTime() || 0 : 0);

interface RecordThumbnailProps {
  id: string;
  subject: string;
  hasFailed: boolean;
  isLoading: boolean;
  image: string | null;
}

const RecordThumbnail = ({ id, subject, hasFailed, isLoading, image }: RecordThumbnailProps) => {
  if (isLoading) return <Skeleton variant='rounded' sx={{ ...THUMBNAIL_SX, border: 0 }} />;

  if (!image) {
    return (
      <Box
        sx={{
          ...THUMBNAIL_SX,
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'customColors.tableHeaderBg',
          color: 'text.disabled',
        }}
      >
        <ImageOutline aria-hidden />
        {!hasFailed && (
          <Box component='span' sx={visuallyHidden}>
            ไม่มีรูปภาพ
          </Box>
        )}
      </Box>
    );
  }

  return (
    <Box
      component='button'
      type='button'
      id={id}
      aria-label={`เปิดรูปภาพบันทึก${subject}`}
      onClick={() => window.open(image, '_blank', 'noopener,noreferrer')}
      sx={{
        ...THUMBNAIL_SX,
        p: 0,
        overflow: 'hidden',
        cursor: 'pointer',
        bgcolor: 'action.hover',
        '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
      }}
    >
      <Box
        component='img'
        src={image}
        alt={`บันทึก${subject}`}
        sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </Box>
  );
};

type RecordRowProps = Pick<BehaviorRecordListProps, 'idPrefix' | 'subject' | 'tone' | 'onDeleted'> & {
  record: BehaviorRecord;
};

const RecordRow = ({ record, idPrefix, subject, tone, onDeleted }: RecordRowProps) => {
  const hasImage = Boolean(record.image);
  const { isLoading, image, error } = useImageQuery(record.image ?? '');
  // The hook answers a failed load with the stock avatar, which would read as a photo of the student.
  const hasFailed = hasImage && !isLoading && Boolean(error);
  const scoreValue = record.score ?? 0;
  const scorePrefix = scoreValue > 0 ? (tone === 'success' ? '+' : '-') : '';

  return (
    <Box
      component='li'
      sx={{
        display: 'flex',
        gap: { xs: 2.5, sm: 3 },
        py: 3,
        px: 1.5,
        mx: -1.5,
        borderRadius: SHAPE_TOKENS.control,
        alignItems: 'flex-start',
        transition: 'background-color 150ms ease',
        '&:hover': { bgcolor: 'action.hover' },
        '&:not(:last-of-type)': { borderBottom: 1, borderColor: 'divider', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
      }}
    >
      <RecordThumbnail
        id={`${idPrefix}-image-button-${record.id}`}
        subject={subject}
        hasFailed={hasFailed}
        isLoading={hasImage && isLoading}
        image={hasImage && !hasFailed ? image : null}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 500, overflowWrap: 'anywhere', lineHeight: 1.45 }}>
          {record.detail || 'ไม่ระบุรายละเอียด'}
        </Typography>
        <Typography variant='caption' component='p' color='text.secondary' suppressHydrationWarning sx={{ mt: 0.5 }}>
          {formatRecordDate(record.date)}
        </Typography>
        {hasFailed && (
          <Typography variant='caption' component='p' sx={{ color: 'error.text', mt: 0.25 }}>
            โหลดรูปไม่สำเร็จ
          </Typography>
        )}
      </Box>
      <Stack sx={{ flexShrink: 0, alignItems: 'flex-end', gap: 1 }}>
        <StatusBadge
          compact
          tone={tone}
          label={
            <Box component='span' sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
              {`${scorePrefix}${scoreValue.toLocaleString('th-TH')} คะแนน`}
            </Box>
          }
        />
        {record.canDelete && onDeleted && (
          <Button
            id={`${idPrefix}-delete-button-${record.id}`}
            aria-label={`ลบ บันทึก${subject} ${record.detail ?? ''}`.trim()}
            size='small'
            variant='text'
            color='error'
            startIcon={<DeleteOutline />}
            onClick={() => onDeleted(record.id)}
            sx={{ color: 'error.text', mr: -1.5, minHeight: 30 }}
          >
            ลบ
          </Button>
        )}
      </Stack>
    </Box>
  );
};

/** รายการบันทึกความดีหรือความประพฤติของนักเรียนหนึ่งคน เรียงจากล่าสุด */
const BehaviorRecordList = ({
  idPrefix,
  subject,
  tone,
  records,
  studentLabel,
  onDeleted,
  onClose,
  embedded,
}: BehaviorRecordListProps) => {
  if (records.length === 0 && embedded) return null;

  const totalScore = records.reduce((sum, record) => sum + (record.score ?? 0), 0);
  const list = (
    <Box component='ul' id={`${idPrefix}-record-list`} sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {records
        .toSorted((left, right) => getTime(right) - getTime(left))
        .map((record) => (
          <RecordRow
            key={record.id}
            record={record}
            idPrefix={idPrefix}
            subject={subject}
            tone={tone}
            onDeleted={onDeleted}
          />
        ))}
    </Box>
  );

  if (embedded) return list;

  const facts = [
    studentLabel,
    records.length > 0 &&
      `${records.length.toLocaleString('th-TH')} ครั้ง รวม ${totalScore.toLocaleString('th-TH')} คะแนน`,
  ].filter(Boolean);

  return (
    // Inside a dialog only the list scrolls, so the title and the close button stay in reach.
    <>
      <AppDialogTitle
        title={`บันทึก${subject}`}
        description={facts.map((fact) => (
          <Box key={String(fact)} component='span' sx={{ display: 'block' }}>
            {fact}
          </Box>
        ))}
        onClose={onClose}
        closeId={`${idPrefix}-record-close-button`}
      />
      <DialogContent
        dividers
        tabIndex={0}
        role='region'
        aria-label={`รายการบันทึก${subject}`}
        sx={{ borderBottom: 0, '&&': { py: 1 } }}
      >
        {records.length > 0 ? (
          list
        ) : (
          <Typography variant='body2' sx={{ textAlign: 'center', py: 8 }}>
            ไม่พบข้อมูล{subject}
          </Typography>
        )}
      </DialogContent>
    </>
  );
};

export default BehaviorRecordList;
