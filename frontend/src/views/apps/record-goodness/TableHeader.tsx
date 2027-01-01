import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import type { FormEvent } from 'react';
import { Magnify } from '@/@core/components/icon/lucide';
import ListFilterBar from '@/@core/components/list-page/ListFilterBar';
import ListSearchField from '@/@core/components/list-page/ListSearchField';

interface TableHeaderProps {
  fullName: string;
  studentId: string;
  onFullNameChange: (value: string) => void;
  onStudentIdChange: (value: string) => void;
  onSearch: () => void;
  onClear: () => void;
}

/** ช่องเดียวค้นได้ทั้งชื่อและรหัส คำที่ขึ้นต้นด้วยตัวเลขคือรหัสนักเรียน */
const TableHeader = ({
  fullName,
  studentId,
  onFullNameChange,
  onStudentIdChange,
  onSearch,
  onClear,
}: TableHeaderProps) => {
  const searchText = studentId || fullName;

  const changeSearch = (value: string) => {
    const isStudentId = /^\s*\d/.test(value);
    onStudentIdChange(isStudentId ? value.trim() : '');
    onFullNameChange(isStudentId ? '' : value);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (searchText) onSearch();
  };

  return (
    <Box component='form' onSubmit={submit}>
      <ListFilterBar id='record-individual-filters' onReset={searchText ? onClear : undefined}>
        <ListSearchField
          id='record-individual-search-input'
          label='ค้นหานักเรียน'
          placeholder='ชื่อหรือรหัสนักเรียน'
          value={searchText}
          onChange={changeSearch}
        />
        <Button
          id='record-individual-search-button'
          type='submit'
          variant='contained'
          size='small'
          disabled={!searchText}
          startIcon={<Magnify />}
          sx={{ minHeight: { xs: 44, sm: 36 } }}
        >
          ค้นหา
        </Button>
      </ListFilterBar>
    </Box>
  );
};

export default TableHeader;
