import StudentProfileLink from '@/components/StudentProfileLink';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import RenderAvatar from '@/@core/components/avatar';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import { type TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import { withoutNameTitle } from '@/views/apps/visit/list/visit-format';

const VisitStudentCell = ({ row }: { row: TeacherVisitStudentRow }) => {
  const [firstName, lastName] = withoutNameTitle(row.fullName).split(/\s+/);

  return (
    <StudentProfileLink studentKey={row.studentKey}>
      <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
        <RenderAvatar row={{ id: row.id, firstName, lastName }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            data-student-name
            sx={{ fontSize: TYPE_SCALE.body.size, fontWeight: FONT_WEIGHTS.medium, color: 'text.primary' }}
          >
            {row.fullName}
          </Typography>
          <Typography sx={{ fontSize: TYPE_SCALE.label.size, color: 'text.secondary' }}>
            @{row.studentId}
            {/* Has its own column in the table, but not on the cards that replace it on a phone */}
            <Box component='span' sx={{ display: { xs: 'block', md: 'none' } }}>
              {row.classroomName}
            </Box>
          </Typography>
        </Box>
      </Box>
    </StudentProfileLink>
  );
};

export default VisitStudentCell;
