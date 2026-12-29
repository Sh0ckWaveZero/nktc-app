import { useStudentProfileHref } from '@/hooks/use-student-profile-href';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { useRef, useState, type Ref } from 'react';
import {
  Alert,
  Box,
  Button,
  Drawer,
  IconButton,
  ListItemButton,
  Skeleton,
  TextField,
  Typography,
  DialogActions,
  DialogContent,
} from '@mui/material';
import { ArrowLeft, ArrowUpRight, CalendarDays, ChevronRight, GraduationCap, IdCard } from 'lucide-react';

import RenderAvatar from '@/@core/components/avatar';
import { formatLongDateThai } from '@/utils/datetime';
import { getActivityTypeLabel } from '../activity-check-in/report-utils';
import { useRoomEntries, type Entry, type RoomEntriesQuery } from './use-room-entries';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface Props extends RoomEntriesQuery {
  label: string;
  title: string;
  onClose: () => void;
}

const STATUS_COLORS = { present: 'success', absent: 'error', late: 'warning' } as const;
const getStatusColor = (status: string) => STATUS_COLORS[status as keyof typeof STATUS_COLORS] ?? 'info';

interface EntriesHeaderProps {
  heading: string;
  caption: string;
  canGoBack: boolean;
  backRef: Ref<HTMLButtonElement>;
  onBack: () => void;
  onClose: () => void;
}

const EntriesHeader = ({ heading, caption, canGoBack, backRef, onBack, onClose }: EntriesHeaderProps) => (
  <AppDialogTitle
    id='entry-title'
    title={heading}
    description={caption}
    onClose={onClose}
    closeId='entry-close-button'
    media={
      canGoBack && (
        <IconButton
          id='entry-back-button'
          ref={backRef}
          size='small'
          aria-label='กลับไปรายชื่อ'
          onClick={onBack}
          sx={{ mt: -1, ml: -2 }}
        >
          <ArrowLeft size={20} />
        </IconButton>
      )
    }
  />
);

interface EntryProfileProps {
  profile: Entry;
  room: Pick<Props, 'label' | 'title' | 'status'>;
  periodLabel: string;
  isRange: boolean;
}

const EntryProfile = ({ profile, room, periodLabel, isRange }: EntryProfileProps) => {
  const profileHref = useStudentProfileHref(profile.studentId);
  return (
    <>
      <DialogContent>
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', mb: 6 }}>
          <RenderAvatar row={profile} customStyle={{ width: 58, height: 58 }} />
          <Box>
            <Typography variant='h6' component='h3'>
              {profile.name || 'ไม่พบชื่อในทะเบียน'}
            </Typography>
            <StatusBadge tone={getStatusColor(room.status)} label={room.title} mt={1} />
          </Box>
        </Box>
        <Box
          component='dl'
          sx={{
            display: 'grid',
            gridTemplateColumns: 'auto minmax(0,1fr)',
            columnGap: 4,
            rowGap: 3,
            m: 0,
            '& dt': { display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' },
            '& dd': { m: 0, overflowWrap: 'anywhere' },
          }}
        >
          <Box component='dt'>
            <IdCard size={18} aria-hidden />
            รหัสนักเรียน
          </Box>
          <Box component='dd'>{profile.code || 'ไม่ระบุ'}</Box>
          <Box component='dt'>
            <GraduationCap size={18} aria-hidden />
            ห้องเรียน
          </Box>
          <Box component='dd'>{room.label}</Box>
          <Box component='dt'>
            <CalendarDays size={18} aria-hidden />
            วันที่
          </Box>
          <Box component='dd'>{formatLongDateThai(profile.date)}</Box>
        </Box>
        {isRange && (
          <Box sx={{ mt: 6, pt: 4, borderTop: 1, borderColor: 'divider' }}>
            <Typography component='h3' variant='subtitle1'>
              ช่วงรายงาน
            </Typography>
            <Typography sx={{ mt: 2, p: 3, bgcolor: 'action.hover', borderRadius: 1 }}>{periodLabel}</Typography>
          </Box>
        )}
      </DialogContent>
      {profile.studentId && (
        <DialogActions>
          <Button
            component='a'
            id='entry-open-student-button'
            variant='outlined'
            color='inherit'
            href={profileHref}
            target='_blank'
            rel='noopener noreferrer'
            endIcon={<ArrowUpRight size={17} />}
          >
            เปิดประวัตินักเรียนในแท็บใหม่
          </Button>
        </DialogActions>
      )}
    </>
  );
};

interface EntryListProps {
  entries: Entry[];
  periodLabel: string;
  isRange: boolean;
  hidden: boolean;
  listRef: Ref<HTMLUListElement>;
  onSelect: (entry: Entry, trigger: HTMLElement) => void;
}

const EntryList = ({ entries, periodLabel, isRange, hidden, listRef, onSelect }: EntryListProps) => {
  const [search, setSearch] = useState('');
  const rows = entries.filter((row) => (row.code + ' ' + row.name).includes(search.trim()));
  return (
    <Box hidden={hidden} sx={{ display: hidden ? 'none' : 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
      <Box sx={{ px: { xs: 4, sm: 5 } }}>
        <Typography variant='body2' color='text.secondary'>
          {periodLabel}
        </Typography>
        <TextField
          fullWidth
          size='small'
          type='search'
          label='ค้นหาชื่อหรือรหัสนักเรียน'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ my: 4 }}
        />
        <Typography variant='body2' role='status'>
          {rows.length ? rows.length + ' รายการ' : 'ไม่พบรายชื่อ'}
        </Typography>
      </Box>
      <Box component='ul' ref={listRef} sx={{ listStyle: 'none', p: 0, my: 2, overflowY: 'auto' }}>
        {rows.map((entry) => (
          <Box component='li' key={entry.key}>
            <ListItemButton
              component='button'
              onClick={(event) => onSelect(entry, event.currentTarget)}
              sx={{ width: '100%', gap: 3, px: 5, py: 3, textAlign: 'left' }}
            >
              <RenderAvatar row={entry} />
              <Box component='span' sx={{ flex: 1, minWidth: 0 }}>
                <Typography component='span' sx={{ display: 'block', fontWeight: 500, overflowWrap: 'anywhere' }}>
                  {entry.name || 'ไม่พบชื่อในทะเบียน'}
                </Typography>
                <Typography component='span' variant='body2' color='text.secondary'>
                  {entry.code} {isRange && formatLongDateThai(entry.date)}
                </Typography>
              </Box>
              <ChevronRight size={18} aria-hidden />
            </ListItemButton>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

/** รายชื่อรายห้องตามสถานะที่เลือก เฉพาะ admin */
const RoomEntries = ({ label, title, onClose, ...query }: Props) => {
  const { status, startDate, endDate, activityType } = query;
  const { entries, isPending, isError, isRange, refetch } = useRoomEntries(query);
  const [selected, setSelected] = useState<Entry | null>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  const scrollTop = useRef(0);
  const listRef = useRef<HTMLUListElement>(null);
  const profile = selected ?? (entries.length === 1 ? entries[0] : null);
  const periodLabel = formatLongDateThai(startDate) + (isRange ? ' ถึง ' + formatLongDateThai(endDate) : '');
  const reportName = activityType ? getActivityTypeLabel(activityType) : 'การมาเรียน';

  const handleSelect = (entry: Entry, trigger: HTMLElement): void => {
    origin.current = trigger;
    scrollTop.current = listRef.current?.scrollTop ?? 0;
    setSelected(entry);
    window.requestAnimationFrame(() => backRef.current?.focus());
  };
  const handleBack = (): void => {
    setSelected(null);
    window.requestAnimationFrame(() => {
      if (listRef.current) listRef.current.scrollTop = scrollTop.current;
      origin.current?.focus({ preventScroll: true });
    });
  };

  return (
    <Drawer
      anchor='right'
      open
      onClose={onClose}
      slotProps={{
        paper: {
          'aria-labelledby': 'entry-title',
          sx: {
            width: 'min(100vw,468px)',
            overflow: 'hidden',
            borderRadius: 0,
            '& button:focus-visible, & a:focus-visible': { outline: '2px solid currentColor', outlineOffset: -2 },
          },
        },
      }}
    >
      <EntriesHeader
        heading={profile ? 'ข้อมูลนักเรียน' : 'รายชื่อผู้' + title}
        caption={profile ? reportName : label}
        canGoBack={!!selected}
        backRef={backRef}
        onBack={handleBack}
        onClose={onClose}
      />
      {isPending ? (
        <Box role='status' aria-label='กำลังโหลดรายชื่อ' sx={{ p: 5 }}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height={60} />
          ))}
        </Box>
      ) : isError ? (
        <Alert severity='error' action={<Button onClick={() => void refetch()}>ลองอีกครั้ง</Button>}>
          โหลดรายชื่อไม่สำเร็จ
        </Alert>
      ) : (
        <>
          {profile && (
            <EntryProfile
              profile={profile}
              room={{ label, title, status }}
              periodLabel={periodLabel}
              isRange={isRange}
            />
          )}
          <EntryList
            entries={entries}
            periodLabel={periodLabel}
            isRange={isRange}
            hidden={!!profile}
            listRef={listRef}
            onSelect={handleSelect}
          />
        </>
      )}
    </Drawer>
  );
};

export default RoomEntries;
