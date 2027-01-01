'use client';

import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Landmark } from 'lucide-react';

import RenderAvatar from '@/@core/components/avatar';
import { FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';
import SHAPE_TOKENS from '@/@core/theme/tokens/shape';
import DepartmentIcon from '@/components/department-icon';
import type {
  DepartmentOrgChart,
  OrgChartDepartment,
  OrgChartExecutive,
} from '@/hooks/queries/useDepartments';

interface CollegeHierarchyViewProps {
  orgChart?: DepartmentOrgChart;
  isLoading: boolean;
}

const CONNECTOR_GAP_PX = 24;
const CONNECTOR_HALF_GAP_PX = CONNECTOR_GAP_PX / 2;
const BRANCH_HEIGHT_PX = 24;
const FORK_DOT_SIZE_PX = 7;
const RAIL_LEFT_OFFSET_PX = 20;
const LEVEL_RAIL_INDENT_PX = 16;
const LEVEL_TICK_WIDTH_PX = 10;

const ForkDot = ({ align = 'center' }: { align?: 'center' | 'rail' }) => (
  <Box
    aria-hidden='true'
    sx={(theme) => ({
      width: FORK_DOT_SIZE_PX,
      height: FORK_DOT_SIZE_PX,
      borderRadius: SHAPE_TOKENS.circle,
      border: `1.5px solid ${theme.palette.divider}`,
      bgcolor: 'background.paper',
      position: 'absolute',
      bottom: -(FORK_DOT_SIZE_PX / 2),
      left: align === 'center' ? '50%' : RAIL_LEFT_OFFSET_PX,
      transform: 'translateX(-50%)',
      zIndex: 2,
      display: { xs: 'none', md: 'block' },
    })}
  />
);

const CounterPill = ({ label }: { label: string }) => (
  <Box
    component='span'
    sx={(theme) => ({
      px: 2,
      py: 0.5,
      borderRadius: SHAPE_TOKENS.control,
      bgcolor: 'action.hover',
      border: `1px solid ${theme.palette.divider}`,
      color: 'text.secondary',
      fontSize: '0.75rem',
      fontWeight: FONT_WEIGHTS.medium,
      fontVariantNumeric: 'tabular-nums',
      lineHeight: 1.4,
      whiteSpace: 'nowrap',
    })}
  >
    {label}
  </Box>
);

const CollegeHierarchySkeleton = () => (
  <Box
    role='status'
    aria-label='กำลังโหลดผังโครงสร้างวิทยาลัย'
    sx={(theme) => ({
      p: { xs: 4, sm: 6 },
      bgcolor: 'background.paper',
      border: `1px solid ${theme.palette.divider}`,
      borderRadius: SHAPE_TOKENS.surface,
    })}
  >
    <Skeleton
      variant='rounded'
      height={76}
      sx={{ maxWidth: 290, mx: 'auto', mb: 6, borderRadius: SHAPE_TOKENS.surface }}
    />
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 4 }}>
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} variant='rounded' height={140} sx={{ borderRadius: SHAPE_TOKENS.surface }} />
      ))}
    </Box>
  </Box>
);

const getExecutiveSubtitle = (person: OrgChartExecutive): string => {
  if (person.adminPosition === 'director') return 'ผู้อำนวยการ';
  if (person.adminDivision) return `รองผู้อำนวยการ ${person.adminDivision}`;
  return 'รองผู้อำนวยการ';
};

const ExecutiveCard = ({
  person,
  emphasized = false,
}: {
  person: OrgChartExecutive;
  emphasized?: boolean;
}) => (
  <Box
    sx={(theme) => ({
      display: 'flex',
      alignItems: 'center',
      width: '100%',
      px: 4,
      py: 3,
      bgcolor: 'background.paper',
      border: `1px solid ${emphasized ? theme.palette.primary.main : theme.palette.divider}`,
      borderRadius: SHAPE_TOKENS.surface,
      position: 'relative',
      zIndex: 1,
    })}
  >
    <RenderAvatar
      row={{ id: person.teacherId, firstName: person.name, lastName: '', avatar: person.avatar || '' }}
      customStyle={{ width: 40, height: 40, mr: 3, flexShrink: 0 }}
    />
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant='body2'
        noWrap
        sx={{ fontWeight: emphasized ? FONT_WEIGHTS.semibold : FONT_WEIGHTS.medium }}
      >
        {person.name}
      </Typography>
      <Typography variant='caption' color='text.secondary' noWrap>
        {getExecutiveSubtitle(person)}
      </Typography>
    </Box>
  </Box>
);

const DirectorSection = ({
  directors,
  hasDeputies,
}: {
  directors: OrgChartExecutive[];
  hasDeputies: boolean;
}) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <Box sx={{ width: '100%', maxWidth: 320, position: 'relative' }}>
      {directors.length > 0 ? (
        <Stack spacing={2}>
          {directors.map((person) => (
            <ExecutiveCard key={person.teacherId} person={person} emphasized />
          ))}
        </Stack>
      ) : (
        <Box
          sx={(theme) => ({
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
            px: 4,
            py: 3.5,
            bgcolor: 'background.paper',
            border: `1px dashed ${theme.palette.divider}`,
            borderRadius: SHAPE_TOKENS.surface,
            position: 'relative',
            zIndex: 1,
          })}
        >
          <Typography variant='body2' sx={{ fontWeight: FONT_WEIGHTS.semibold }}>
            ผู้อำนวยการวิทยาลัย
          </Typography>
          <Typography variant='caption' color='text.disabled'>
            ยังไม่ระบุบัญชีในระบบ
          </Typography>
        </Box>
      )}
      {hasDeputies && <ForkDot align='center' />}
    </Box>

    {hasDeputies && (
      <Box
        aria-hidden='true'
        sx={(theme) => ({
          width: '1px',
          height: `${BRANCH_HEIGHT_PX}px`,
          bgcolor: theme.palette.divider,
          display: { xs: 'none', md: 'block' },
        })}
      />
    )}
  </Box>
);

const DepartmentOrgCard = ({ dept, maxStudents }: { dept: OrgChartDepartment; maxStudents: number }) => {
  const share = Math.round((dept.studentCount / maxStudents) * 100);
  const levels = dept.levels ?? [];

  return (
    <Box
      sx={(theme) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: 2.5,
        p: 4,
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: SHAPE_TOKENS.surface,
      })}
    >
      <Stack direction='row' spacing={2.5} sx={{ alignItems: 'center', minWidth: 0 }}>
        <DepartmentIcon name={dept.name} icon={dept.icon} size={28} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography noWrap title={dept.name} sx={{ fontSize: TYPE_SCALE.body.size, fontWeight: FONT_WEIGHTS.semibold }}>
            {dept.name}
          </Typography>
          <Typography variant='caption' color='text.secondary' noWrap sx={{ fontVariantNumeric: 'tabular-nums' }}>
            ครู {dept.teacherCount} ห้อง {dept.classroomCount} นักเรียน {dept.studentCount}
          </Typography>
        </Box>
      </Stack>

      <LinearProgress
        variant='determinate'
        value={share}
        aria-hidden='true'
        sx={(theme) => ({
          height: 4,
          borderRadius: SHAPE_TOKENS.control,
          bgcolor: theme.palette.action.hover,
          '& .MuiLinearProgress-bar': {
            borderRadius: SHAPE_TOKENS.control,
            bgcolor: theme.palette.info.main,
          },
        })}
      />

      <Box sx={(theme) => ({ pt: 2, borderTop: `1px solid ${theme.palette.divider}` })}>
        {dept.headTeacher ? (
          <Stack direction='row' spacing={2} sx={{ alignItems: 'center', minWidth: 0 }}>
            <RenderAvatar
              row={{
                id: dept.headTeacher.teacherId,
                firstName: dept.headTeacher.name,
                lastName: '',
                avatar: dept.headTeacher.avatar || '',
              }}
              customStyle={{ width: 24, height: 24, mr: 0, fontSize: '0.68rem', flexShrink: 0 }}
            />
            <Typography variant='caption' noWrap sx={{ fontWeight: FONT_WEIGHTS.medium }}>
              หัวหน้าแผนก: {dept.headTeacher.name}
            </Typography>
          </Stack>
        ) : (
          <Typography variant='caption' color='text.disabled'>
            ยังไม่ระบุหัวหน้าแผนก
          </Typography>
        )}
      </Box>

      {levels.length > 0 && (
        <Box
          sx={(theme) => ({
            ml: 2,
            pl: `${LEVEL_RAIL_INDENT_PX}px`,
            borderLeft: `1px solid ${theme.palette.divider}`,
          })}
        >
          <Stack spacing={1.5}>
            {levels.map((level) => (
              <Stack
                key={level.levelName}
                direction='row'
                sx={{ alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}
              >
                <Box
                  aria-hidden='true'
                  sx={(theme) => ({
                    position: 'absolute',
                    left: -LEVEL_RAIL_INDENT_PX,
                    top: '50%',
                    width: LEVEL_TICK_WIDTH_PX,
                    height: '1px',
                    bgcolor: theme.palette.divider,
                  })}
                />
                <Typography variant='caption' sx={{ fontWeight: FONT_WEIGHTS.medium }}>
                  {level.levelName}
                </Typography>
                <Typography variant='caption' color='text.secondary' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {level.classroomCount} ห้อง นักเรียน {level.studentCount} คน
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
};

const DeputyBranchGrid = ({
  deputies,
  supervisedByDeputy,
  maxStudents,
}: {
  deputies: OrgChartExecutive[];
  supervisedByDeputy: Map<string, OrgChartDepartment[]>;
  maxStudents: number;
}) => {
  const deputyColumns = Math.max(1, Math.min(deputies.length, 3));
  const showTopBar = deputies.length > 1;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: `repeat(${deputyColumns}, minmax(0, 1fr))` },
        gap: { xs: 3, md: `${CONNECTOR_GAP_PX}px` },
        maxWidth: deputyColumns === 1 ? 340 : deputyColumns === 2 ? 720 : '100%',
        mx: 'auto',
        mt: { xs: 3, md: 0 },
        alignItems: 'start',
      }}
    >
      {deputies.map((person, index) => {
        const isFirst = index === 0;
        const isLast = index === deputies.length - 1;
        const isMiddle = !isFirst && !isLast;
        const assignedDepartments = supervisedByDeputy.get(person.teacherId) ?? [];

        return (
          <Box
            key={person.teacherId}
            sx={(theme) => ({
              position: 'relative',
              pt: { md: `${BRANCH_HEIGHT_PX}px` },
              '&::before': showTopBar
                ? {
                    content: '""',
                    display: { xs: 'none', md: 'block' },
                    position: 'absolute',
                    top: 0,
                    left: isFirst ? '50%' : `-${CONNECTOR_HALF_GAP_PX}px`,
                    right: isLast ? '50%' : `-${CONNECTOR_HALF_GAP_PX}px`,
                    height: isMiddle ? '1px' : `${BRANCH_HEIGHT_PX}px`,
                    borderTop: `1px solid ${theme.palette.divider}`,
                    borderLeft: isFirst ? `1px solid ${theme.palette.divider}` : 'none',
                    borderRight: isLast ? `1px solid ${theme.palette.divider}` : 'none',
                    borderTopLeftRadius: isFirst ? SHAPE_TOKENS.surface : 0,
                    borderTopRightRadius: isLast ? SHAPE_TOKENS.surface : 0,
                  }
                : undefined,
              '&::after':
                isMiddle || !showTopBar
                  ? {
                      content: '""',
                      display: { xs: 'none', md: 'block' },
                      position: 'absolute',
                      top: 0,
                      left: '50%',
                      width: '1px',
                      height: `${BRANCH_HEIGHT_PX}px`,
                      bgcolor: theme.palette.divider,
                    }
                  : undefined,
            })}
          >
            <Box sx={{ position: 'relative' }}>
              <ExecutiveCard person={person} />
              {assignedDepartments.length > 0 && <ForkDot align='rail' />}
            </Box>
            {assignedDepartments.length > 0 && (
              <Box
                sx={(theme) => ({
                  position: 'relative',
                  ml: { xs: 3, md: `${RAIL_LEFT_OFFSET_PX}px` },
                  pl: { xs: 3, md: '16px' },
                  pt: 3,
                  borderLeft: `1px solid ${theme.palette.divider}`,
                })}
              >
                <Stack spacing={2.5}>
                  {assignedDepartments.map((dept) => (
                    <Box key={dept.id} sx={{ position: 'relative' }}>
                      <Box
                        aria-hidden='true'
                        sx={(theme) => ({
                          position: 'absolute',
                          left: -16,
                          top: 24,
                          width: 16,
                          height: '1px',
                          bgcolor: theme.palette.divider,
                          display: { xs: 'none', md: 'block' },
                        })}
                      />
                      <DepartmentOrgCard dept={dept} maxStudents={maxStudents} />
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
};

const SectionDivider = ({ label, count }: { label: string; count: number }) => (
  <Stack direction='row' spacing={3} sx={{ alignItems: 'center', my: 6 }}>
    <Box sx={(theme) => ({ flex: 1, height: '1px', bgcolor: theme.palette.divider })} />
    <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center' }}>
      <Typography variant='caption' color='text.secondary' sx={{ fontWeight: FONT_WEIGHTS.medium }}>
        {label}
      </Typography>
      <CounterPill label={`${count} แผนก`} />
    </Stack>
    <Box sx={(theme) => ({ flex: 1, height: '1px', bgcolor: theme.palette.divider })} />
  </Stack>
);

/** ผังโครงสร้างวิทยาลัยจริง: ผู้อำนวยการ -> รองผู้อำนวยการ (พร้อมฝ่ายและแผนกที่กำกับ) -> แผนกวิชาและระดับชั้น */
const CollegeHierarchyView = ({ orgChart, isLoading }: CollegeHierarchyViewProps) => {
  if (isLoading || !orgChart) {
    return <CollegeHierarchySkeleton />;
  }

  const directors = orgChart.executives.filter((person) => person.adminPosition === 'director');
  const deputies = orgChart.executives.filter((person) => person.adminPosition === 'deputy_director');
  const deputyIds = new Set(deputies.map((person) => person.teacherId));
  const departments = orgChart.departments;
  const maxStudents = Math.max(1, ...departments.map((dept) => dept.studentCount));

  const supervisedByDeputy = new Map<string, OrgChartDepartment[]>();
  const unassignedDepartments: OrgChartDepartment[] = [];

  for (const dept of departments) {
    if (dept.supervisorTeacherId && deputyIds.has(dept.supervisorTeacherId)) {
      const list = supervisedByDeputy.get(dept.supervisorTeacherId) ?? [];
      list.push(dept);
      supervisedByDeputy.set(dept.supervisorTeacherId, list);
    } else {
      unassignedDepartments.push(dept);
    }
  }

  const hasAssignedSupervision = supervisedByDeputy.size > 0;

  return (
    <Box
      aria-label='ผังโครงสร้างวิทยาลัย'
      sx={(theme) => ({
        p: { xs: 4, sm: 6 },
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: SHAPE_TOKENS.surface,
      })}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ mb: 6, justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1.5 }}
      >
        <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center', color: 'info.main' }}>
          <Landmark size={16} strokeWidth={1.75} />
          <Typography variant='subtitle2' sx={{ fontWeight: FONT_WEIGHTS.semibold, color: 'text.primary' }}>
            ผังสายบริหารและแผนกวิชา
          </Typography>
        </Stack>
        <Typography variant='caption' color='text.secondary'>
          ฝ่ายบริหาร {orgChart.executives.length} คน แผนกวิชา {departments.length} แผนก
        </Typography>
      </Stack>

      <DirectorSection directors={directors} hasDeputies={deputies.length > 0} />
      {deputies.length > 0 && (
        <DeputyBranchGrid
          deputies={deputies}
          supervisedByDeputy={supervisedByDeputy}
          maxStudents={maxStudents}
        />
      )}

      {unassignedDepartments.length > 0 && (
        <>
          <SectionDivider
            label={hasAssignedSupervision ? 'แผนกวิชาที่ยังไม่ระบุผู้กำกับ' : 'แผนกวิชาและระดับชั้น'}
            count={unassignedDepartments.length}
          />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' },
              gap: 4,
            }}
          >
            {unassignedDepartments.map((dept) => (
              <DepartmentOrgCard key={dept.id} dept={dept} maxStudents={maxStudents} />
            ))}
          </Box>
        </>
      )}
    </Box>
  );
};

export default CollegeHierarchyView;
