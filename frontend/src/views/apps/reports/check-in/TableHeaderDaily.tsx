import { classroomOption } from '@/components/department-options';
import Button from '@mui/material/Button';
import { BsXCircle } from '@/@core/components/icon/lucide';
import FacetFilter, { type FacetOption } from '@/@core/components/list-page/FacetFilter';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import type { DailyReportClassroom } from '../daily-report.types';
import { useMay } from '@/hooks/useMay';
import ReportDatePicker from '../components/ReportDatePicker';

interface TableHeaderDailyProps {
  classrooms: DailyReportClassroom[];
  classroomName: string | undefined;
  onClassroomChange: (name: string) => void;
  selectedDate: Date | null;
  onDateChange: (date: Date | null) => void;
  onDelete: () => void;
  isDeleteDisabled: boolean;
  activityType?: string;
  activityTypes?: FacetOption[];
  onActivityTypeChange?: (activityType: string) => void;
}

const TableHeaderDaily = ({
  classrooms,
  classroomName,
  onClassroomChange,
  selectedDate,
  onDateChange,
  onDelete,
  isDeleteDisabled,
  activityType,
  activityTypes,
  onActivityTypeChange,
}: TableHeaderDailyProps) => {
  const mayDelete = useMay(activityTypes ? 'activities.delete' : 'attendance.delete');

  return (
    <ListFilterBar
      id='daily-check-in-filters'
      tools={
        mayDelete && (
          <Button
            id='delete-daily-check-in-button'
            disabled={isDeleteDisabled}
            color='error'
            size='small'
            startIcon={<BsXCircle />}
            sx={{ minHeight: { xs: 44, sm: 36 } }}
            variant='outlined'
            onClick={onDelete}
          >
            ลบการเช็คชื่อ
          </Button>
        )
      }
    >
      <ReportDatePicker label='เลือกวันที่' value={selectedDate} onChange={onDateChange} />
      {activityTypes && onActivityTypeChange && (
        <FacetFilter
          id='select-activity-type'
          label='ประเภทกิจกรรม'
          required
          options={activityTypes}
          value={activityType ? [activityType] : []}
          onChange={([type]) => onActivityTypeChange(type)}
        />
      )}
      <FacetFilter
        id='daily-check-in-classroom'
        label='ห้องเรียน'
        required
        options={classrooms.map((room) => classroomOption(room, room.name))}
        value={classroomName ? [classroomName] : []}
        onChange={([name]) => onClassroomChange(name)}
      />
    </ListFilterBar>
  );
};

export default TableHeaderDaily;
