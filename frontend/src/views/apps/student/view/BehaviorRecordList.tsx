import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';

import { DeleteOutline, ImageOutline } from '@/@core/components/icon/lucide';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import useImageQuery from '@/hooks/useImageQuery';

export interface BehaviorRecord {
  id: string;
  detail?: string | null;
  score?: number | null;
  date?: string | null;
  image?: string | null;
}

interface BehaviorRecordListProps {
  idPrefix: 'goodness' | 'badness';
  /** ชื่อประเภทบันทึก เช่น "ความดี" ใช้ประกอบหัวข้อและข้อความทุกจุด */
  subject: string;
  tone: 'success' | 'error';
  records: BehaviorRecord[];
  studentLabel?: string;
  canDelete: boolean;
  onDeleted?: (id: string) => void;
  embedded: boolean;
}

const THUMBNAIL_SIZE = 56;
const THUMBNAIL_SX = {
  width: THUMBNAIL_SIZE,
  height: THUMBNAIL_SIZE,
  flexShrink: 0,
  borderRadius: SHAPE_TOKENS.control,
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
    ? `${dateFormatter.format(date)} · ${timeFormatter.format(date)} น.`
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
  if (isLoading) return <Skeleton variant='rounded' sx={THUMBNAIL_SX} />;

  if (!image) {
    return (
      <Box
        sx={{ ...THUMBNAIL_SX, display: 'grid', placeItems: 'center', bgcolor: 'action.hover', color: 'text.disabled' }}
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
        border: 0,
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

type RecordRowProps = Pick<BehaviorRecordListProps, 'idPrefix' | 'subject' | 'tone' | 'canDelete' | 'onDeleted'> & {
  record: BehaviorRecord;
};

const RecordRow = ({ record, idPrefix, subject, tone, canDelete, onDeleted }: RecordRowProps) => {
  const hasImage = Boolean(record.image);
  const { isLoading, image, error } = useImageQuery(record.image ?? '');
  // The hook answers a failed load with the stock avatar, which would read as a photo of the student.
  const hasFailed = hasImage && !isLoading && Boolean(error);

  return (
    <Box
      component='li'
      sx={{
        display: 'flex',
        gap: 3,
        py: 3,
        alignItems: 'flex-start',
        '&:not(:last-of-type)': { borderBottom: 1, borderColor: 'divider' },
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
        <Typography sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{record.detail || 'ไม่ระบุรายละเอียด'}</Typography>
        <Typography variant='caption' component='p' suppressHydrationWarning>
          {formatRecordDate(record.date)}
        </Typography>
        {hasFailed && (
          <Typography variant='caption' component='p'>
            โหลดรูปไม่สำเร็จ
          </Typography>
        )}
      </Box>
      <Stack sx={{ flexShrink: 0, alignItems: 'flex-end', gap: 1 }}>
        <Typography
          component='span'
          sx={{ color: `${tone}.text`, fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
        >
          {(record.score ?? 0).toLocaleString('th-TH')} คะแนน
        </Typography>
        {canDelete && (
          <Button
            id={`${idPrefix}-delete-button-${record.id}`}
            aria-label={`ลบ บันทึก${subject} ${record.detail ?? ''}`.trim()}
            size='small'
            variant='text'
            color='error'
            startIcon={<DeleteOutline />}
            onClick={() => onDeleted?.(record.id)}
            sx={{ color: 'error.text', mr: -2 }}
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
  canDelete,
  onDeleted,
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
            canDelete={canDelete}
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
    <Card sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, boxShadow: 0 }}>
      <CardHeader
        title={`บันทึก${subject}`}
        subheader={facts.map((fact) => (
          <Box key={String(fact)} component='span' sx={{ display: 'block' }}>
            {fact}
          </Box>
        ))}
        slotProps={{ title: { variant: 'h6', component: 'h2' }, subheader: { variant: 'body2' } }}
        sx={{ flexShrink: 0, pr: 14, borderBottom: 1, borderColor: 'divider' }}
      />
      <CardContent
        tabIndex={0}
        role='region'
        aria-label={`รายการบันทึก${subject}`}
        sx={{ overflowY: 'auto', '&&': { py: 1 } }}
      >
        {records.length > 0 ? (
          list
        ) : (
          <Typography variant='body2' sx={{ textAlign: 'center', py: 8 }}>
            ไม่พบข้อมูล{subject}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default BehaviorRecordList;
