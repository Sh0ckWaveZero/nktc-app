'use client';

import { classroomOption } from '@/components/department-options';
import FacetFilter from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';

import ReportDatePicker from '../../components/ReportDatePicker';
import CheckInAction, { type DevelopmentReset } from './CheckInAction';
import CheckInNoteField from './CheckInNoteField';

interface CheckInClassroom {
  id: string;
  name: string;
}

interface CheckInControlsProps {
  classrooms: CheckInClassroom[];
  defaultClassroom: CheckInClassroom | null;
  currentStudentsCount: number;
  /** Students without a status yet. */
  pendingCount: number;
  /** Students whose status is picked but not saved. */
  checkedCount: number;
  loading: boolean;
  hasSavedCheckIn: boolean;
  developmentReset?: DevelopmentReset;
  selectedDate?: Date | null;
  onClassroomChange: (classroomName: string) => void;
  onDateChange?: (date: Date | null) => void;
  onClear: () => void;
  onSaveCheckIn: () => void;
  activityType?: string;
  onActivityTypeChange?: (activityType: string) => void;
  activityTypes?: { value: string; label: string }[];
  noteValue?: string;
  onNoteChange?: (value: string) => void;
}

/** Picks what to take attendance for, in the same filter row as every list page. */
const CheckInControls = ({
  classrooms,
  defaultClassroom,
  currentStudentsCount,
  pendingCount,
  checkedCount,
  loading,
  hasSavedCheckIn,
  developmentReset,
  selectedDate,
  onClassroomChange,
  onDateChange,
  onClear,
  onSaveCheckIn,
  activityType = '',
  onActivityTypeChange,
  activityTypes,
  noteValue = '',
  onNoteChange,
}: CheckInControlsProps) => {
  const isLocked = loading || !defaultClassroom?.id || hasSavedCheckIn;

  return (
    <>
      <ListFilterBar
        id='checkin-controls-section'
        tools={
          <CheckInAction
            canSave={!isLocked && currentStudentsCount > 0 && pendingCount === 0}
            progress={pendingCount > 0 ? `เหลืออีก ${pendingCount} คน` : 'เช็คครบแล้ว'}
            loading={loading}
            hasSavedCheckIn={hasSavedCheckIn}
            developmentReset={developmentReset}
            checkedCount={checkedCount}
            onClear={onClear}
            onSave={onSaveCheckIn}
          />
        }
      >
        {onDateChange && <ReportDatePicker label='วันที่เช็คชื่อ' value={selectedDate ?? null} onChange={onDateChange} />}
        {activityTypes && onActivityTypeChange && (
          <FacetFilter
            id='checkin-activity-type'
            label='ประเภทกิจกรรม'
            required
            options={activityTypes}
            value={activityType ? [activityType] : []}
            onChange={([type]) => onActivityTypeChange(type)}
          />
        )}
        <FacetFilter
          id='checkin-classroom'
          label='ห้องเรียน'
          required
          options={classrooms.map((room) => classroomOption(room, room.name))}
          value={defaultClassroom ? [defaultClassroom.name] : []}
          onChange={([name]) => onClassroomChange(name)}
        />
      </ListFilterBar>

      {onNoteChange && <CheckInNoteField value={noteValue} disabled={isLocked} onChange={onNoteChange} />}
    </>
  );
};

export default CheckInControls;
