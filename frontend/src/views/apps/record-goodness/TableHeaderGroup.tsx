import Button from '@mui/material/Button';
import { AccountPlus, PencilLine, UsersRound } from '@/@core/components/icon/lucide';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';

interface TableHeaderGroupProps {
  onOpenClassroom: () => void;
  onOpenGoodnessDetail: () => void;
  onOpenSelectStudents: () => void;
  students: unknown[];
}

const buttonSx = { minHeight: { xs: 44, sm: 36 } } as const;

const TableHeaderGroup = ({
  onOpenClassroom,
  onOpenGoodnessDetail,
  onOpenSelectStudents,
  students,
}: TableHeaderGroupProps) => (
  <ListFilterBar
    id='record-group-toolbar'
    tools={
      <Button
        id='record-group-add-detail-button'
        variant='contained'
        size='small'
        sx={{ ...buttonSx, width: { xs: '100%', sm: 'auto' } }}
        disabled={students.length === 0}
        startIcon={<PencilLine />}
        onClick={onOpenGoodnessDetail}
      >
        เพิ่มรายละเอียด
      </Button>
    }
  >
    <Button
      id='record-group-add-students-button'
      variant='outlined'
      size='small'
      sx={buttonSx}
      startIcon={<AccountPlus />}
      onClick={onOpenSelectStudents}
    >
      เพิ่มชื่อ
    </Button>
    <Button
      id='record-group-add-classroom-button'
      variant='outlined'
      size='small'
      sx={buttonSx}
      startIcon={<UsersRound />}
      onClick={onOpenClassroom}
    >
      เพิ่มชั้นเรียน
    </Button>
  </ListFilterBar>
);

export default TableHeaderGroup;
