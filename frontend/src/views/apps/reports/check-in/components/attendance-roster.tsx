import { Box, Button, Divider, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import StatusBadge from '@/@core/components/dashboard/StatusBadge';
import { DESIGN_COLORS } from '@/@core/theme/tokens/colors';
import StudentIdentity from '@/components/student-identity';

const options = [
  { value: 'present', label: 'มา', tone: 'success' },
  { value: 'late', label: 'สาย', tone: 'warning' },
  { value: 'absent', label: 'ขาด', tone: 'error' },
  { value: 'leave', label: 'ลา', tone: 'info' },
  { value: 'internship', label: 'ฝึกงาน', tone: 'secondary' },
] as const;

interface Props {
  students: {
    id: string;
    studentId: string | null;
    user: { account: { firstName: string; lastName: string; avatar: object | null } | null } | null;
  }[];
  marks: Record<string, string>;
  onChange: (marks: Record<string, string>) => void;
  review?: boolean;
}

const AttendanceRoster = ({ students, marks, onChange, review = false }: Props) => {
  const unmarked = students.filter((student) => !marks[student.id]);
  const totals = options
    .map(({ value, label }) => ({ label, count: students.filter((s) => marks[s.id] === value).length }))
    .filter(({ count }) => count);
  const fillPresent = () =>
    onChange({ ...marks, ...Object.fromEntries(unmarked.map((student) => [student.id, 'present'])) });
  return (
    <Box>
      <Stack
        spacing={2}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          py: 3,
          bgcolor: 'background.paper',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Stack direction='row' sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant='subtitle2' aria-live='polite'>
            {totals.length
              ? totals.map(({ label, count }) => label + ' ' + count).join('  ')
              : 'นักเรียน ' + students.length + ' คน'}
          </Typography>
          <StatusBadge
            compact
            tone={unmarked.length ? 'warning' : 'success'}
            label={unmarked.length ? 'เหลืออีก ' + unmarked.length + ' คน' : 'เช็กครบแล้ว'}
          />
        </Stack>
        {unmarked.length > 0 && (
          <Button id='attendance-fill-present-button' fullWidth variant='contained' onClick={fillPresent}>
            {unmarked.length === students.length ? 'มาครบทุกคน' : 'คนที่เหลือมาทั้งหมด'}
          </Button>
        )}
      </Stack>
      <Stack divider={<Divider />}>
        {students.map((student) => {
          const account = student.user?.account;
          const fullName = [account?.firstName, account?.lastName].filter(Boolean).join(' ') || 'ไม่ระบุชื่อ';
          return (
            <Stack key={student.id} spacing={2} sx={{ py: 3 }}>
              <StudentIdentity
                studentKey={review ? undefined : student.id}
                studentId={student.studentId}
                newTab
                fullName={fullName}
                avatar={account?.avatar}
              />
              <ToggleButtonGroup
                id={'attendance-status-' + student.id}
                exclusive
                fullWidth
                value={marks[student.id] ?? null}
                aria-label={'สถานะของ ' + fullName}
                onChange={(_, value: string | null) => {
                  if (value) onChange({ ...marks, [student.id]: value });
                }}
              >
                {options.map(({ value, label, tone }) => {
                  const { light, dark } = DESIGN_COLORS.softStatus[tone];
                  return (
                    <ToggleButton
                      key={value}
                      id={'attendance-status-' + student.id + '-' + value}
                      value={value}
                      sx={(theme) => ({
                        minHeight: 44,
                        px: 1,
                        whiteSpace: 'nowrap',
                        color: 'text.secondary',
                        '&&.Mui-selected, &&.Mui-selected:hover': {
                          backgroundColor: light[0],
                          color: light[1],
                          borderColor: light[1],
                          fontWeight: 600,
                          ...theme.applyStyles('dark', {
                            backgroundColor: dark[0],
                            color: dark[1],
                            borderColor: dark[1],
                          }),
                        },
                      })}
                    >
                      {label}
                    </ToggleButton>
                  );
                })}
              </ToggleButtonGroup>
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
};
export default AttendanceRoster;
