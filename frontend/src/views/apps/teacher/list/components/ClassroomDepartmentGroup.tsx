import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Collapse from '@mui/material/Collapse';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ChevronDown } from 'lucide-react';

import DepartmentIcon from '@/components/department-icon';
import type { Classroom } from '@/types/apps/teacherTypes';

export interface ClassroomGroup {
  department: string;
  departmentIcon?: string | null;
  items: Classroom[];
}

interface ClassroomDepartmentGroupProps {
  group: ClassroomGroup;
  isExpanded: boolean;
  selectedIds: Set<string>;
  getClassroomId: (classroom: Classroom) => string;
  getClassroomLabel: (classroom: Classroom) => string;
  onToggleGroup: (department: string) => void;
  onToggleClassroom: (classroom: Classroom) => void;
}

const ClassroomDepartmentGroup = ({
  group,
  isExpanded,
  selectedIds,
  getClassroomId,
  getClassroomLabel,
  onToggleGroup,
  onToggleClassroom,
}: ClassroomDepartmentGroupProps) => {
  const selectedInGroup = group.items.filter((room) => selectedIds.has(getClassroomId(room))).length;
  const countText =
    selectedInGroup > 0 ? `เลือก ${selectedInGroup}/${group.items.length}` : `${group.items.length} ห้อง`;

  return (
    <Box>
      <Box
        component='button'
        type='button'
        aria-expanded={isExpanded}
        onClick={() => onToggleGroup(group.department)}
        sx={{
          width: '100%',
          position: 'sticky',
          top: 0,
          zIndex: 1,
          px: { xs: 4, sm: 5 },
          py: 1.5,
          border: 0,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'customColors.tableHeaderBg',
          color: 'text.primary',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          textAlign: 'left',
          fontFamily: 'inherit',
          '&:hover': { bgcolor: 'action.hover' },
          '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
        }}
      >
        <Stack direction='row' spacing={1.5} sx={{ alignItems: 'center', minWidth: 0, flex: 1 }}>
          <DepartmentIcon size={24} name={group.department} icon={group.departmentIcon} />
          <Typography
            variant='caption'
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {group.department}
          </Typography>
        </Stack>
        <Stack direction='row' spacing={1} sx={{ alignItems: 'center', flexShrink: 0 }}>
          <Typography
            variant='caption'
            color={selectedInGroup > 0 ? 'primary.main' : 'text.secondary'}
            sx={{ fontWeight: selectedInGroup > 0 ? 600 : 400, fontVariantNumeric: 'tabular-nums' }}
          >
            {countText}
          </Typography>
          <Box
            aria-hidden='true'
            sx={{
              display: 'inline-flex',
              color: 'text.secondary',
              transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
              transition: 'transform 160ms ease',
            }}
          >
            <ChevronDown size={16} />
          </Box>
        </Stack>
      </Box>
      <Collapse in={isExpanded} unmountOnExit>
        <List disablePadding>
          {group.items.map((classroom) => {
            const classroomId = getClassroomId(classroom);
            const isSelected = selectedIds.has(classroomId);
            return (
              <ListItemButton
                key={classroomId}
                id={`classroom-option-${classroomId}`}
                role='checkbox'
                aria-checked={isSelected}
                onClick={() => onToggleClassroom(classroom)}
                sx={(theme) => ({
                  px: { xs: 3, sm: 4 },
                  py: 1,
                  minHeight: 46,
                  gap: 1.5,
                  borderBottom: 1,
                  borderColor: 'divider',
                  bgcolor: isSelected
                    ? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.16 : 0.08)
                    : 'transparent',
                  '&:hover': {
                    bgcolor: isSelected
                      ? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.22 : 0.12)
                      : theme.palette.action.hover,
                  },
                })}
              >
                <Checkbox
                  id={`classroom-checkbox-${classroomId}`}
                  checked={isSelected}
                  tabIndex={-1}
                  disableRipple
                  size='small'
                  sx={{ p: 0.5 }}
                  slotProps={{ input: { 'aria-hidden': true } }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    id={`classroom-name-${classroomId}`}
                    variant='body2'
                    sx={{ fontWeight: isSelected ? 600 : 500, overflowWrap: 'anywhere' }}
                  >
                    {getClassroomLabel(classroom)}
                  </Typography>
                  {classroom.program?.name && (
                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                      {classroom.program.name}
                    </Typography>
                  )}
                </Box>
              </ListItemButton>
            );
          })}
        </List>
      </Collapse>
    </Box>
  );
};

export default ClassroomDepartmentGroup;
