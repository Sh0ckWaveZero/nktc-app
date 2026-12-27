'use client';

// ** React Imports
import React, { useState, useEffect } from 'react';

// ** MUI Imports
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// ** Icon Imports
import Icon from '@/@core/components/icon';

// ** Custom Components Imports
import { Controller } from 'react-hook-form';
import ThaiDatePicker from '@/@core/components/mui/date-picker-thai';

interface TableHeaderProps {
  control: any;
  classroomLoading: boolean;
  classrooms: any[];
  datePickLabel: string;
  loadingStudents: boolean;
  isPending?: boolean;
  onClear: () => void;
  onSubmit: () => void;
  onSearchChange: (event: any, value: string, reason: string) => void;
  students: any[];
  showDatePicker?: boolean;
}

const StudentAutocomplete = React.memo(({ value, onChange, students, loadingStudents, onSearchChange }: any) => {
  const [localInputValue, setLocalInputValue] = useState('');

  useEffect(() => {
    if (value) {
      const account = value?.user?.account || value?.account;
      let displayName: string;
      if (account) {
        const { title = '', firstName = '', lastName = '' } = account;
        displayName = `${title}${firstName} ${lastName}`.trim();
      } else if (value.fullName) {
        displayName = `${value.title || ''}${value.fullName}`;
      } else {
        displayName = value.studentId || value.id || '';
      }
      setLocalInputValue(displayName);
    }
    // Note: We DON'T clear localInputValue when value is null
    // This allows users to type freely without the input being cleared
  }, [value]);

  return (
    <Autocomplete
      id='goodness-report-filter-student-autocomplete'
      value={value || null}
      inputValue={localInputValue}
      options={Array.isArray(students) ? students : []}
      loading={loadingStudents}
      freeSolo
      clearOnBlur={false}
      selectOnFocus
      handleHomeEndKeys
      onInputChange={(event, newInputValue, reason) => {
        // Always update local input value (allow typing and preserve value on blur)
        setLocalInputValue(newInputValue || '');

        // Only trigger search on user typing (not blur or reset)
        if (reason !== 'blur' && reason !== 'reset') {
          onSearchChange(event, newInputValue, reason);
        }
      }}
      onChange={(_, newValue: any) => {
        // Allow both object selection and string input (freeSolo)
        if (typeof newValue === 'string') {
          // If user typed a custom value and selected it
          onChange(null);
        } else {
          onChange(newValue);
        }
      }}
      getOptionLabel={(option: any) => {
        if (typeof option === 'string') return option;
        const account = option?.user?.account || option?.account;
        if (account) {
          const { title = '', firstName = '', lastName = '' } = account;
          const label = `${title}${firstName} ${lastName}`.trim();
          if (label) return label;
        }
        if (option?.fullName) {
          return `${option?.title || ''}${option.fullName}`;
        }
        return option?.studentId || option?.id || '';
      }}
      isOptionEqualToValue={(option: any, val: any) => {
        if (!option || !val) return false;
        return option.id === val.id;
      }}
      renderOption={(props, option: any) => {
        const { key, ...optionProps } = props;
        const account = option?.user?.account || option?.account;
        let displayText: string;
        if (account) {
          const { title = '', firstName = '', lastName = '' } = account;
          displayText = `${title}${firstName} ${lastName}`.trim();
        } else if (option?.fullName) {
          displayText = `${option?.title || ''}${option.fullName}`;
        } else {
          displayText = option?.studentId || option?.id || '';
        }
        return (
          <li {...optionProps} key={option.id || key}>
            <Box>
              <Typography variant='body2'>{displayText}</Typography>
              <Typography
                variant='caption'
                sx={{
                  color: 'text.secondary',
                }}
              >
                {option.studentId || ''}
              </Typography>
            </Box>
          </li>
        );
      }}
      slotProps={{
        listbox: { sx: { maxHeight: 400, p: 2 } },
        popper: { sx: { zIndex: 1300 } },
      }}
      renderInput={(params) => {
        const startAdornment = params.slotProps?.input?.startAdornment;

        return (
          <TextField
            {...params}
            label='ค้นหารายชื่อนักเรียน'
            placeholder='ระบุชื่อ หรือ รหัสประจำตัว'
            slotProps={{
              ...params.slotProps,
              input: {
                ...(params.slotProps?.input ?? {}),
                startAdornment: (
                  <>
                    <Icon
                      icon='mdi:account-search-outline'
                      fontSize='1.25rem'
                      style={{ marginRight: 8, opacity: 0.6 }}
                    />
                    {startAdornment}
                  </>
                ),
                sx: { height: { xs: 44, sm: 48 }, borderRadius: 2, bgcolor: 'background.paper' },
              },
              inputLabel: {
                ...(params.slotProps?.inputLabel ?? {}),
                shrink: true,
                sx: { transform: 'translate(14px, -9px) scale(0.75)' },
              },
            }}
          />
        );
      }}
      noOptionsText='ไม่พบรายชื่อนักเรียน'
    />
  );
});

StudentAutocomplete.displayName = 'StudentAutocomplete';

const TableHeader = (props: TableHeaderProps) => {
  const {
    control,
    classroomLoading,
    classrooms,
    datePickLabel,
    loadingStudents,
    isPending = false,
    onClear,
    onSubmit,
    onSearchChange,
    students,
    showDatePicker = true,
  } = props;

  return (
    <Box id='goodness-report-header-container'>
      <Grid container spacing={6} sx={{ alignItems: 'flex-start' }}>
        <Grid size={{ xs: 12, md: showDatePicker ? 3.5 : 5 }}>
          <FormControl fullWidth>
            <Controller
              name='student'
              control={control}
              render={({ field: { onChange, value } }) => (
                <StudentAutocomplete
                  value={value}
                  onChange={onChange}
                  students={students}
                  loadingStudents={loadingStudents}
                  onSearchChange={onSearchChange}
                />
              )}
            />
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, md: showDatePicker ? 3 : 4 }}>
          <FormControl fullWidth>
            <Controller
              name='classroom'
              control={control}
              render={({ field: { onChange, value } }) => (
                <Autocomplete
                  id='goodness-report-classroom-autocomplete'
                  value={value || null}
                  options={Array.isArray(classrooms) ? classrooms : []}
                  loading={classroomLoading}
                  onChange={(_, newValue) => onChange(newValue)}
                  getOptionLabel={(option: any) => option?.name ?? ''}
                  isOptionEqualToValue={(option: any, val: any) => option?.id === val?.id}
                  renderOption={(props, option: any) => (
                    <li {...props} key={option.id}>
                      {option.name}
                    </li>
                  )}
                  slotProps={{ popper: { sx: { zIndex: 1300 } } }}
                  renderInput={(params) => {
                    const startAdornment = params.slotProps?.input?.startAdornment;

                    return (
                      <TextField
                        {...params}
                        label='ชั้นเรียน'
                        placeholder='เลือกชั้นเรียน'
                        slotProps={{
                          ...params.slotProps,
                          input: {
                            ...(params.slotProps?.input ?? {}),
                            startAdornment: (
                              <>
                                <Icon
                                  icon='mdi:google-classroom'
                                  fontSize='1.25rem'
                                  style={{ marginRight: 8, opacity: 0.6 }}
                                />
                                {startAdornment}
                              </>
                            ),
                            sx: { height: { xs: 44, sm: 48 }, borderRadius: 2, bgcolor: 'background.paper' },
                          },
                          inputLabel: {
                            ...(params.slotProps?.inputLabel ?? {}),
                            shrink: true,
                            sx: { transform: 'translate(14px, -9px) scale(0.75)' },
                          },
                        }}
                      />
                    );
                  }}
                  noOptionsText='ไม่พบข้อมูลชั้นเรียน'
                />
              )}
            />
          </FormControl>
        </Grid>

        {showDatePicker && (
          <Grid size={{ xs: 12, md: 2.5 }}>
            <FormControl fullWidth>
              <Controller
                name={datePickLabel.includes('ดี') ? 'goodDate' : 'badDate'}
                control={control}
                render={({ field: { value, onChange } }) => (
                  <ThaiDatePicker
                    label={datePickLabel}
                    value={value}
                    onChange={onChange}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        placeholder: 'ระบุวันที่',
                        sx: {
                          '& .MuiOutlinedInput-root': {
                            height: { xs: 44, sm: 48 },
                            borderRadius: 2,
                            bgcolor: 'background.paper',
                          },
                          '& .MuiInputLabel-root': {
                            transform: 'translate(14px, -9px) scale(0.75)',
                          },
                        },
                        slotProps: {
                          input: {
                            startAdornment: (
                              <Icon
                                icon='mdi:calendar-range'
                                fontSize='1.25rem'
                                style={{ marginRight: 8, opacity: 0.6 }}
                              />
                            ),
                          },
                        },
                      },
                    }}
                  />
                )}
              />
            </FormControl>
          </Grid>
        )}

        <Grid size={{ xs: 12, md: 3 }}>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Button
              id='goodness-report-search-button'
              fullWidth
              variant='contained'
              onClick={onSubmit}
              loading={isPending}
              disabled={isPending}
              startIcon={<Icon icon='mdi:magnify' />}
              sx={{ height: { xs: 44, sm: 48 } }}
            >
              แสดงรายงาน
            </Button>
            <Button
              id='goodness-report-clear-button'
              variant='text'
              color='secondary'
              onClick={onClear}
              sx={{ flexShrink: 0, height: { xs: 44, sm: 48 } }}
            >
              ล้างค่า
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TableHeader;
