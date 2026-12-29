// ** React Imports
import { useState, useMemo, useCallback, memo } from 'react';
import {
  Drawer,
  Typography,
  FormControl,
  Box,
  Autocomplete,
  Checkbox,
  Skeleton,
  Button,
  DialogActions,
  DialogContent,
} from '@mui/material';
import { AppTextField } from '@/@core/components/form';
import { isEmpty } from '@/@core/utils/utils';
import { Classroom } from '@/types/apps/teacherTypes';
import { useClassrooms } from '@/hooks/queries/useClassrooms';
import { ContentSaveOutline } from '@/@core/components/icon/lucide';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';

interface SidebarAddClassroomType {
  open: boolean;
  toggle: () => void;
  onSubmitted: (event: any, value: any) => void;
  defaultValues: Classroom[];
  isSubmitting?: boolean;
}

// Loading fallback component - memoized to prevent unnecessary re-renders
const LoadingFallback = memo(() => (
  <Box
    id='classroom-loading-fallback'
    role='status'
    aria-busy='true'
    aria-label='กำลังโหลดข้อมูล'
    sx={{ p: { xs: 3, sm: 4 }, minHeight: 160 }}
  >
    <Skeleton variant='text' width='35%' />
    <Skeleton variant='rounded' height={56} />
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
      <Skeleton variant='rounded' width={80} height={38} />
      <Skeleton variant='rounded' width={96} height={38} />
    </Box>
  </Box>
));

LoadingFallback.displayName = 'LoadingFallback';

// Helper function to normalize classrooms data - extracted outside component
const normalizeClassroomsData = (classroomsData: unknown): Classroom[] => {
  if (!classroomsData) return [];
  if (Array.isArray(classroomsData)) {
    return classroomsData;
  }
  if (
    classroomsData &&
    typeof classroomsData === 'object' &&
    'data' in classroomsData &&
    Array.isArray(classroomsData.data)
  ) {
    return classroomsData.data;
  }
  return [];
};

// Helper function to get option label - extracted outside component
const getOptionLabel = (option: Classroom | null): string => {
  if (!option) return '';
  return option?.name || 'ไม่มีชื่อ';
};

// Helper function to compare options - extracted outside component
const isOptionEqualToValue = (option: Classroom, value: Classroom): boolean => {
  const optionId = option.id || option.classroomId;
  const valueId = value.id || value.classroomId;
  return optionId === valueId;
};

// Helper function to group by department - extracted outside component
const groupByDepartment = (option: Classroom): string => {
  return option.department?.name || 'ไม่ระบุแผนก';
};

// Inner component that uses useQuery
const AddClassroomForm = memo(
  ({
    onSubmitted,
    onCancel,
    defaultValues,
    isSubmitting = false,
  }: {
    onSubmitted: (event: any, value: any) => void;
    onCancel: () => void;
    defaultValues: Classroom[];
    isSubmitting?: boolean;
  }) => {
    // Use custom hook following project structure
    const { data: classroomsData, isLoading } = useClassrooms();

    // All hooks must be called before any conditional returns
    const [values, setValues] = useState<Classroom[]>(() => defaultValues || []);

    // Ensure classrooms is always an array - memoized
    const classrooms = useMemo(() => {
      const data = normalizeClassroomsData(classroomsData);
      return data.toSorted((a, b) => (a.department?.name ?? '').localeCompare(b.department?.name ?? '', 'th'));
    }, [classroomsData]);

    // Memoize enable state computation
    const enable = useMemo(() => !isEmpty(values), [values]);

    // Memoize change handler to prevent unnecessary re-renders
    const onHandleChange = useCallback((_event: unknown, newValue: Classroom[]) => {
      setValues(newValue);
    }, []);

    // Memoize form submit handler
    const handleSubmit = useCallback(
      (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmitted(event, values);
      },
      [onSubmitted, values],
    );

    // Memoize render option function to prevent recreation on every render
    const renderOption = useCallback(
      (
        props: React.HTMLAttributes<HTMLLIElement> & { key?: React.Key },
        option: Classroom,
        { selected }: { selected: boolean },
      ) => {
        const { key, ...otherProps } = props;
        const optionId = option.id || option.classroomId || String(key ?? '') || '';
        return (
          <li key={key} id={`classroom-option-${optionId}`} {...otherProps}>
            <Checkbox id={`classroom-checkbox-${optionId}`} style={{ marginRight: 8 }} checked={selected} />
            <Typography id={`classroom-name-${optionId}`} variant='body2' sx={{ fontWeight: 500 }}>
              {option.name}
            </Typography>
          </li>
        );
      },
      [],
    );

    // Memoize render input function
    const renderInput = useCallback(
      (params: any) => (
        <AppTextField
          {...params}
          id='classroom-autocomplete-input'
          error={isEmpty(values)}
          helperText={isEmpty(values) ? 'กรุณาเลือกห้องที่ปรึกษา' : ''}
          label='ห้องที่ปรึกษา'
          placeholder='เลือกห้องที่ปรึกษา'
        />
      ),
      [values],
    );

    // Show loading state after all hooks are called
    if (isLoading) {
      return <LoadingFallback />;
    }

    return (
      <form id='add-classroom-form' onSubmit={handleSubmit}>
        <DialogContent>
          <FormControl id='classroom-form-control' fullWidth>
            <Autocomplete
              id='checkboxes-tags-classroom'
              multiple
              limitTags={15}
              value={values}
              options={classrooms}
              onChange={onHandleChange}
              getOptionLabel={getOptionLabel}
              isOptionEqualToValue={isOptionEqualToValue}
              renderOption={renderOption}
              renderInput={renderInput}
              forcePopupIcon={true}
              groupBy={groupByDepartment}
              noOptionsText='ไม่พบข้อมูล'
            />
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button id='cancel-classroom-button' variant='outlined' color='inherit' onClick={onCancel}>
            ยกเลิก
          </Button>
          <Button
            id='submit-classroom-button'
            type='submit'
            variant='contained'
            startIcon={<ContentSaveOutline />}
            loading={isSubmitting}
            loadingPosition='start'
            disabled={!enable || isSubmitting}
          >
            บันทึกข้อมูล
          </Button>
        </DialogActions>
      </form>
    );
  },
);

AddClassroomForm.displayName = 'AddClassroomForm';

// Main component - memoized to prevent unnecessary re-renders
const SidebarAddClassroom = memo((props: SidebarAddClassroomType) => {
  const { open, toggle, onSubmitted, defaultValues, isSubmitting = false } = props;

  // Memoize close handler
  const handleClose = useCallback(() => {
    toggle();
  }, [toggle]);

  if (!open) return null;

  return (
    <Drawer
      id='add-classroom-drawer'
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      slotProps={{ paper: { 'aria-labelledby': 'add-classroom-drawer-title' } }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 'min(100vw, 400px)', sm: 400 } } }}
    >
      <AppDialogTitle
        id='add-classroom-drawer-title'
        title='เพิ่มห้องที่ปรึกษา'
        onClose={handleClose}
        closeId='add-classroom-drawer-close'
      />
      <AddClassroomForm
        key={JSON.stringify(defaultValues)}
        onSubmitted={onSubmitted}
        defaultValues={defaultValues}
        isSubmitting={isSubmitting}
        onCancel={handleClose}
      />
    </Drawer>
  );
});

SidebarAddClassroom.displayName = 'SidebarAddClassroom';

export default SidebarAddClassroom;
