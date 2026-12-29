import StudentProfileLink from '@/components/StudentProfileLink';
import type { GridColDef } from '@mui/x-data-grid';
import { ROW_ACTIONS_COLUMN } from '@/@core/components/data-grid/row-actions';
import { TableEmptyState } from '@/@core/components/check-in/CustomNoRowsOverlay';
import AppDataGrid from '@/@core/components/data-grid/AppDataGrid';
import { getStudentClassroom, getStudentId, getStudentName } from '@/utils/student';
import RemoveStudentRowAction from '@/views/apps/record-badness/components/RemoveStudentRowAction';

interface GroupStudent {
  id: string;
}

interface GroupStudentTableProps {
  idPrefix: string;
  students: GroupStudent[];
  onRemoveStudent: (id: string) => void;
}

const COLUMN_BASE = { sortable: false, hideSortIcons: true } as const;

const NoStudents = () => <TableEmptyState text='ยังไม่ได้เพิ่มนักเรียน' />;

/** รายชื่อนักเรียนที่เลือกไว้ก่อนบันทึกแบบกลุ่ม ใช้ร่วมกันทั้งความดีและพฤติกรรม */
const GroupStudentTable = ({ idPrefix, students, onRemoveStudent }: GroupStudentTableProps) => {
  const columns: GridColDef<GroupStudent>[] = [
    {
      ...COLUMN_BASE,
      field: 'studentId',
      headerName: 'รหัสนักเรียน',
      flex: 0.8,
      minWidth: 140,
      valueGetter: (_value, row) => getStudentId(row),
    },
    {
      ...COLUMN_BASE,
      field: 'fullName',
      headerName: 'ชื่อ-นามสกุล',
      flex: 1.2,
      minWidth: 180,
      valueGetter: (_value, row) => getStudentName(row),
      // รายชื่อที่เลือกไว้ยังไม่ได้บันทึก จึงเปิดโปรไฟล์ในแท็บใหม่
      renderCell: ({ row }) => (
        <StudentProfileLink studentKey={row.id} newTab>
          <span data-student-name>{getStudentName(row)}</span>
        </StudentProfileLink>
      ),
    },
    {
      ...COLUMN_BASE,
      field: 'classroomName',
      headerName: 'ชั้นเรียน',
      flex: 1,
      minWidth: 160,
      valueGetter: (_value, row) => getStudentClassroom(row)?.name || '-',
    },
    {
      ...ROW_ACTIONS_COLUMN,
      renderCell: ({ row }) => (
        <RemoveStudentRowAction
          id={`${idPrefix}-remove-button-${row.id}`}
          studentName={getStudentName(row)}
          onRemove={() => onRemoveStudent(row.id)}
        />
      ),
    },
  ];

  return (
    <AppDataGrid
      rows={students}
      columns={columns as GridColDef[]}
      initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
      slots={{ noRowsOverlay: NoStudents }}
      card={{ trailing: 'actions' }}
    />
  );
};

export default GroupStudentTable;
