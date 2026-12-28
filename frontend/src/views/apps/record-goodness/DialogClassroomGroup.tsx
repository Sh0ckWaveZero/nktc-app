// Vercel best practice: Import directly from component files to avoid loading entire library (bundle-barrel-imports)
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { createFilterOptions } from '@mui/material';
import React, { ChangeEvent, startTransition, useCallback, useMemo, useState } from 'react';
import { ViewTransition } from 'react';
import { AppTextField } from '@/@core/components/form';
import { isEmpty } from '@/@core/utils/utils';
import ClassroomStudentSelection from '@/views/apps/record-goodness/components/ClassroomStudentSelection';
import { StyledClassroomDialog } from './DialogClassroomGroup.styles';
import { Close as CloseIcon } from '@/@core/components/icon/lucide';

interface Classroom {
  id: string;
  name: string;
  [key: string]: any;
}

interface Student {
  id: string;
  studentId: string;
  fullName?: string;
  title?: string;
  account?: {
    title?: string;
    firstName?: string;
    lastName?: string;
  };
  classroom?: {
    name: string;
  };
  [key: string]: any;
}

type Props = {
  classroomLoading: boolean;
  classrooms: Classroom[];
  defaultClassroom: Classroom | null;
  handleCloseSelectStudents: () => void;
  onAddClassroom: () => void;
  onCloseClassroom: () => void;
  onHandleClassroomChange: (event: ChangeEvent<any>, value: Classroom | null) => void;
  onSelectionModelChange: (newSelection: any) => void;
  openSelectClassroom: boolean;
  selectClassrooms: any;
  studentLoading: boolean;
  studentsList: Student[];
};

// Create filter options outside component to avoid recreation on each render
const filterOptions = createFilterOptions<any>({
  matchFrom: 'any',
  stringify: (option: any) => option?.name || '',
});

export default function DialogClassroomGoodnessGroup({
  classroomLoading,
  classrooms,
  defaultClassroom,
  handleCloseSelectStudents,
  onAddClassroom,
  onCloseClassroom,
  onHandleClassroomChange,
  onSelectionModelChange,
  openSelectClassroom,
  selectClassrooms,
  studentLoading,
  studentsList,
}: Props) {
  const [pageSize, setPageSize] = useState(10);
  const [localSelection, setLocalSelection] = useState<string[]>([]);

  // Reset local selection when classroom changes
  const currentClassroomId = defaultClassroom?.id ?? null;
  const [prevClassroomId, setPrevClassroomId] = useState<string | null>(currentClassroomId);
  if (prevClassroomId !== currentClassroomId) {
    setPrevClassroomId(currentClassroomId);
    if (localSelection.length > 0) setLocalSelection([]);
  }

  // Get IDs of students from current classroom only
  const currentClassroomIds = useMemo(() => {
    if (!studentsList || !Array.isArray(studentsList)) return new Set<string>();
    return new Set(studentsList.filter((s) => s?.id).map((s) => String(s.id)));
  }, [studentsList]);

  // Memoize rows to prevent undefined errors
  const rows = useMemo(() => {
    if (!studentsList || !Array.isArray(studentsList) || !defaultClassroom) {
      return [];
    }

    const seen = new Set<string>();
    return studentsList
      .filter((row) => row?.id != null && !seen.has(row.id) && seen.add(row.id))
      .map((row, index) => ({
        ...row,
        id: String(row.id || `${defaultClassroom.id}-${index}`),
      }));
  }, [defaultClassroom, studentsList]);

  // Handle selection changes - updates both local state and global state
  const handleSelectionChange = useCallback(
    (newSelection: any) => {
      let idArray: string[];

      if (Array.isArray(newSelection)) {
        idArray = newSelection.map((id) => String(id));
      } else if (typeof newSelection === 'object' && 'ids' in newSelection) {
        if (newSelection.type === 'exclude') {
          // 'exclude' = all rows except listed ids; empty ids = select all
          const excludedIds = new Set(Array.from(newSelection.ids || []).map(String));
          idArray = rows.filter((row) => !excludedIds.has(String(row.id))).map((row) => row.id);
        } else {
          idArray = Array.from(newSelection.ids || []).map((id) => String(id));
        }
      } else {
        idArray = [];
      }

      setLocalSelection(idArray);

      const otherRoomsSelected = Array.isArray(selectClassrooms)
        ? selectClassrooms.filter((s: any) => {
            if (!s || !s.id) return false;
            return !currentClassroomIds.has(String(s.id));
          })
        : [];

      const selectedIds = new Set(idArray);
      const currentRoomStudents = Array.isArray(studentsList)
        ? studentsList.filter((s) => s && s.id && selectedIds.has(String(s.id)))
        : [];

      onSelectionModelChange([...otherRoomsSelected, ...currentRoomStudents]);
    },
    [currentClassroomIds, selectClassrooms, studentsList, rows, onSelectionModelChange],
  );

  // Sort classrooms by department name to prevent duplicate headers in Autocomplete groupBy
  const sortedClassrooms = useMemo(() => {
    if (!Array.isArray(classrooms)) return [];
    return classrooms.toSorted((a, b) => {
      const deptA = a?.department?.name ?? '';
      const deptB = b?.department?.name ?? '';
      return deptA.localeCompare(deptB, 'th');
    });
  }, [classrooms]);

  return (
    <StyledClassroomDialog
      onClose={handleCloseSelectStudents}
      aria-labelledby='dialog-classroom-group-title'
      open={openSelectClassroom}
      fullWidth
      maxWidth={'sm'}
    >
      {onCloseClassroom ? (
        <IconButton
          id='dialog-classroom-group-close-button'
          aria-label='close'
          onClick={onCloseClassroom}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      ) : null}
      <DialogTitle id='dialog-classroom-group-title'>เพิ่มรายชื่อตามห้องเรียน</DialogTitle>
      <DialogContent>
        <FormControl
          id='dialog-classroom-group-classroom-form'
          fullWidth
          sx={{
            my: 2,
          }}
        >
          <Autocomplete
            id='dialog-classroom-group-classroom-select'
            limitTags={15}
            value={defaultClassroom}
            options={sortedClassrooms}
            onChange={(_, newValue: any) => {
              startTransition(() => {
                onHandleClassroomChange(_, newValue);
              });
            }}
            filterOptions={filterOptions}
            getOptionLabel={(option: any) => option?.name ?? ''}
            isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
            renderOption={(props, option) => {
              // eslint-disable-next-line react/prop-types
              const { key, ...rest } = props as React.HTMLAttributes<HTMLLIElement> & { key?: React.Key };
              return (
                <li key={key} {...rest}>
                  {option.name}
                </li>
              );
            }}
            renderInput={(params) => (
              <AppTextField
                {...params}
                error={isEmpty(classrooms) && classroomLoading}
                label='ค้นหาห้องเรียน'
                placeholder='ค้นหาห้องเรียน'
              />
            )}
            groupBy={(option: any) => option?.department?.name}
            noOptionsText='ไม่พบข้อมูล'
          />
        </FormControl>
        <ViewTransition enter='fade-in' exit='fade-out' default='none'>
          {!defaultClassroom || !Array.isArray(studentsList) || studentsList.length === 0 ? (
            <Box
              id='dialog-classroom-group-empty-state'
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 300,
                my: 2,
              }}
            >
              <Typography
                id='dialog-classroom-group-empty-message'
                variant='body2'
                sx={{
                  color: 'text.secondary',
                }}
              >
                กรุณาเลือกห้องเรียนเพื่อแสดงรายชื่อนักเรียน
              </Typography>
            </Box>
          ) : (
            <ClassroomStudentSelection
              key={defaultClassroom.id}
              rows={rows}
              selectedIds={localSelection}
              loading={studentLoading}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
              onSelectionChange={handleSelectionChange}
            />
          )}
        </ViewTransition>
      </DialogContent>
      <DialogActions
        id='dialog-classroom-group-actions'
        sx={{
          my: 2,
        }}
      >
        <Button
          id='dialog-classroom-group-add-button'
          variant='contained'
          disabled={isEmpty(selectClassrooms)}
          onClick={() => onAddClassroom()}
        >
          เพิ่มรายชื่อ
        </Button>
      </DialogActions>
    </StyledClassroomDialog>
  );
}
