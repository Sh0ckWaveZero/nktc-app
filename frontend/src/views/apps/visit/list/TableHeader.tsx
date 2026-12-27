import { memo } from 'react';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { FilterGrid, SectionBox } from '@/@core/components/filter-panel';
import { AppFilterTextField, AppFilterAutocomplete, AppFilterFormControl, AppFilterSelect } from '@/@core/components/form';
import { Close } from '@/@core/components/icon/lucide';

interface ClassroomOption {
  id: string;
  name: string;
}

// The picker has no clear (×) control, so this entry is how the filter goes back to every classroom.
const ALL_CLASSROOMS_OPTION: ClassroomOption = { id: '__all__', name: 'ทุกห้องที่รับผิดชอบ' };

// A classroom id never contains an underscore, so the "all" entry cannot be mistaken for a real classroom.
const isAllClassrooms = (option: ClassroomOption | null | undefined): boolean =>
  option?.id === ALL_CLASSROOMS_OPTION.id;

interface TableHeaderProps {
  classroomOptions: ClassroomOption[];
  selectedClassroomId: string | null;
  searchValue: string;
  visitStatusFilter: 'all' | 'recorded' | 'pending';
  onClassroomChange: (value: ClassroomOption | null) => void;
  onSearchChange: (value: string) => void;
  onVisitStatusChange: (value: 'all' | 'recorded' | 'pending') => void;
}

const TableHeader = memo(
  ({
    classroomOptions,
    selectedClassroomId,
    searchValue,
    visitStatusFilter,
    onClassroomChange,
    onSearchChange,
    onVisitStatusChange,
  }: TableHeaderProps) => {
    const selectedClassroom = classroomOptions.find((opt) => opt.id === selectedClassroomId) ?? null;
    const pickerOptions = [ALL_CLASSROOMS_OPTION, ...classroomOptions.filter((option) => !isAllClassrooms(option))];

    return (
      <Grid
        id='visit-list-table-header'
        container
        spacing={3}
        sx={{ px: { xs: 3, sm: 4, lg: 5 }, pt: { xs: 4, sm: 5 }, pb: { xs: 3, sm: 4 } }}
      >
        <Grid size={12}>
          <SectionBox id='visit-list-filter-surface'>
            <Grid container spacing={{ xs: 1.5, sm: 2 }}>
              <FilterGrid id='visit-list-classroom-filter' size={{ xs: 12, md: 4 }}>
                <AppFilterAutocomplete
                  id='visit-classroom-filter'
                  fullWidth
                  disablePortal={false}
                  value={selectedClassroom}
                  options={pickerOptions}
                  onChange={(_, newValue) =>
                    onClassroomChange(isAllClassrooms(newValue) ? null : (newValue as ClassroomOption | null))
                  }
                  getOptionLabel={(option) => (option as ClassroomOption).name ?? ''}
                  isOptionEqualToValue={(option, value) =>
                    !isAllClassrooms(option as ClassroomOption) &&
                    (option as ClassroomOption).id === (value as ClassroomOption).id
                  }
                  renderInput={(params) => (
                    // MUI puts the picker's own id on the input, so the TextField must not override it or the label points nowhere
                    <AppFilterTextField
                      {...params}
                      label='ห้องเรียน'
                      placeholder='เลือกห้องที่รับผิดชอบ'
                      slotProps={{
                        ...params.slotProps,
                        inputLabel: { shrink: true },
                      }}
                    />
                  )}
                  noOptionsText='ไม่พบข้อมูลห้องเรียน'
                />
              </FilterGrid>

              <FilterGrid id='visit-list-search-filter' size={{ xs: 12, md: 5 }}>
                <AppFilterTextField
                  id='visit-list-search-input'
                  fullWidth
                  label='ค้นหานักเรียน'
                  placeholder='ค้นหาจากรหัสนักเรียน ชื่อ-นามสกุล หรือห้องเรียน'
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  slotProps={{
                    input: {
                      endAdornment: searchValue ? (
                        <InputAdornment position='end'>
                          <IconButton
                            id='clear-visit-search-button'
                            size='small'
                            edge='end'
                            onClick={() => onSearchChange('')}
                            aria-label='ล้างคำค้นหา'
                          >
                            <Close fontSize='small' />
                          </IconButton>
                        </InputAdornment>
                      ) : undefined,
                    },
                  }}
                />
              </FilterGrid>

              <FilterGrid id='visit-list-status-filter' size={{ xs: 12, md: 3 }}>
                <AppFilterFormControl id='visit-status-form-control' fullWidth>
                  <InputLabel id='visit-status-label' shrink>
                    สถานะบันทึก
                  </InputLabel>
                  <AppFilterSelect
                    id='visit-status-select'
                    labelId='visit-status-label'
                    placeholder='สถานะบันทึก'
                    value={visitStatusFilter}
                    onChange={(e) => onVisitStatusChange(e.target.value as 'all' | 'recorded' | 'pending')}
                    displayEmpty
                    input={<OutlinedInput label='สถานะบันทึก' notched />}
                  >
                    <MenuItem value='all'>ทุกสถานะ</MenuItem>
                    <MenuItem value='recorded'>บันทึกแล้ว</MenuItem>
                    <MenuItem value='pending'>รอบันทึก</MenuItem>
                  </AppFilterSelect>
                </AppFilterFormControl>
              </FilterGrid>
            </Grid>
          </SectionBox>
        </Grid>
      </Grid>
    );
  },
);

TableHeader.displayName = 'VisitTableHeader';

export default TableHeader;
