'use client';

import { Box, type SelectChangeEvent } from '@mui/material';

import SHAPE_TOKENS from '@/@core/theme/tokens/shape';

import ReportDatePicker from '../../components/ReportDatePicker';
import CheckInAction, { type DevelopmentReset } from './CheckInAction';
import CheckInNoteField from './CheckInNoteField';
import CheckInSelect from './CheckInSelect';

interface CheckInClassroom {
  id: string;
  name: string;
}

interface CheckInControlsProps {
  isMobile: boolean;
  classrooms: CheckInClassroom[];
  defaultClassroom: CheckInClassroom | null;
  currentStudentsCount: number;
  isComplete: boolean;
  loading: boolean;
  hasSavedCheckIn: boolean;
  developmentReset?: DevelopmentReset;
  selectedDate?: Date | null;
  formSize: 'small' | 'medium';
  inputFontSize: string;
  buttonSize: 'small' | 'medium';
  onClassroomChange: (event: SelectChangeEvent) => void;
  onDateChange?: (date: Date | null) => void;
  onSaveCheckIn: () => void;
  activityType?: string;
  onActivityTypeChange?: (event: SelectChangeEvent) => void;
  activityTypes?: { value: string; label: string }[];
  noteValue?: string;
  onNoteChange?: (value: string) => void;
}

const CheckInControls = ({
  isMobile,
  classrooms,
  defaultClassroom,
  currentStudentsCount,
  isComplete,
  loading,
  hasSavedCheckIn,
  developmentReset,
  selectedDate,
  formSize,
  inputFontSize,
  buttonSize,
  onClassroomChange,
  onDateChange,
  onSaveCheckIn,
  activityType = '',
  onActivityTypeChange,
  activityTypes,
  noteValue = '',
  onNoteChange,
}: CheckInControlsProps) => {
  const controlHeight = isMobile ? '2.75rem' : '2.5rem';
  const selectLayout = { isMobile, size: formSize, fontSize: inputFontSize, height: controlHeight };
  const isLocked = loading || !defaultClassroom?.id || hasSavedCheckIn;

  return (
    <Box
      id='checkin-controls-section'
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        width: '100%',
        p: 0,
        backgroundColor: 'transparent',
      }}
    >
      {/* Controls Row */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? 2 : 3,
          flexDirection: isMobile ? 'column' : 'row',
          width: '100%',
        }}
      >
        {activityTypes && onActivityTypeChange && (
          <CheckInSelect
            {...selectLayout}
            idPrefix='checkin-activity-type'
            label='เลือกประเภทกิจกรรม'
            value={activityType}
            options={activityTypes.map((type) => ({ key: type.value, ...type }))}
            onChange={onActivityTypeChange}
          />
        )}

        <CheckInSelect
          {...selectLayout}
          idPrefix='checkin-classroom'
          label='เลือกห้องเรียน'
          value={defaultClassroom?.name ?? ''}
          options={classrooms.map(({ id, name }) => ({ key: id, value: name, label: name }))}
          emptyText='ไม่มีห้องเรียน'
          onChange={onClassroomChange}
        />

        {onDateChange && (
          <Box
            id='checkin-date-controls'
            sx={{
              flex: isMobile ? '1 1 auto' : '0 0 15rem',
              width: '100%',
            }}
          >
            <ReportDatePicker
              label='วันที่เช็คชื่อ'
              value={selectedDate ?? null}
              onChange={onDateChange}
              slotProps={{
                textField: {
                  size: formSize,
                  sx: {
                    '& .MuiInputBase-root': {
                      height: controlHeight,
                      borderRadius: SHAPE_TOKENS.control,
                      backgroundColor: 'background.paper',
                    },
                    '& .MuiInputBase-input': {
                      fontSize: inputFontSize,
                    },
                  },
                },
              }}
            />
          </Box>
        )}

        <CheckInAction
          isMobile={isMobile}
          size={buttonSize}
          height={controlHeight}
          canSave={!isLocked && currentStudentsCount > 0 && isComplete}
          loading={loading}
          hasSavedCheckIn={hasSavedCheckIn}
          developmentReset={developmentReset}
          onSave={onSaveCheckIn}
        />
      </Box>

      {onNoteChange && (
        <CheckInNoteField
          value={noteValue}
          size={formSize}
          fontSize={inputFontSize}
          disabled={isLocked}
          onChange={onNoteChange}
        />
      )}
    </Box>
  );
};

export default CheckInControls;
