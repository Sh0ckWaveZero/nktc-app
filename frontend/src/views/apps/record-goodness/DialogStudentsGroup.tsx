import StudentIdentity from '@/components/student-identity';
import { Autocomplete, Button, Checkbox, Dialog, DialogActions, DialogContent, FormControl } from '@mui/material';
import { ChangeEvent } from 'react';
import { AppTextField } from '@/@core/components/form';
import AppDialogTitle from '@/@core/components/dialogs/AppDialogTitle';
import { AccountPlus } from '@/@core/components/icon/lucide';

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
  [key: string]: any;
}

type Props = {
  handleCloseSelectStudents: () => void;
  onAddStudents: () => void;
  onSearchStudents: (event: ChangeEvent<any>, value: any, reason: any) => void;
  onSelectStudents: (event: ChangeEvent<any>, value: any) => void;
  openSelectStudents: boolean;
  studentLoading: boolean;
  studentsList: Student[];
};

// Server-side filtering - return all options from API without additional filtering
const filterOptions = (options: any[]) => options;

function getStudentDisplayName(option: any): string {
  // Structure from account nested: { account: { title, firstName, lastName } }
  const account = option?.user?.account || option?.account;
  if (account) {
    const { title = '', firstName = '', lastName = '' } = account;
    const label = `${title} ${firstName} ${lastName}`.trim();
    if (label) return label;
  }
  // Structure from /students/list: { fullName, title }
  if (option?.fullName) {
    return `${option.title || ''} ${option.fullName}`.trim();
  }
  return option?.studentId || option?.id || '';
}

function DialogStudentGroup({
  handleCloseSelectStudents,
  onAddStudents,
  onSearchStudents,
  onSelectStudents,
  openSelectStudents,
  studentLoading,
  studentsList,
}: Props) {
  return (
    <Dialog
      onClose={handleCloseSelectStudents}
      aria-labelledby='dialog-students-group-title'
      open={openSelectStudents}
      fullWidth
      maxWidth={'sm'}
    >
      <AppDialogTitle
        id='dialog-students-group-title'
        title='เพิ่มรายชื่อนักเรียน'
        onClose={handleCloseSelectStudents}
        closeId='dialog-students-group-close-button'
      />
      <DialogContent>
        <FormControl fullWidth>
          <Autocomplete
            id='checkboxes-tags-classroom'
            multiple
            disableCloseOnSelect
            limitTags={20}
            options={Array.isArray(studentsList) ? studentsList : []}
            onChange={onSelectStudents}
            onInputChange={onSearchStudents}
            loading={studentLoading}
            filterOptions={filterOptions}
            getOptionLabel={(option: any) => {
              if (typeof option === 'string') return option;
              return getStudentDisplayName(option);
            }}
            isOptionEqualToValue={(option: any, value: any) => {
              if (typeof option === 'string' || typeof value === 'string') {
                return option === value;
              }
              return (
                (option?.id && option.id === value?.id) || (option?.studentId && option.studentId === value?.studentId)
              );
            }}
            renderOption={(props: any, option: any, { selected }) => {
              const { key, ...optionProps } = props;
              const uniqueKey = key ?? option.id ?? option.studentId;
              return (
                <li key={uniqueKey} {...optionProps}>
                  <Checkbox
                    style={{
                      marginRight: 8,
                    }}
                    checked={selected}
                  />
                  <StudentIdentity fullName={getStudentDisplayName(option)} studentId={option.studentId} />
                </li>
              );
            }}
            renderInput={(params: any) => (
              <AppTextField {...params} label='รายชื่อนักเรียน' placeholder='เพิ่มรายชื่อนักเรียน' shrinkLabel />
            )}
            noOptionsText='ไม่พบข้อมูล'
          />
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button
          startIcon={<AccountPlus />}
          id='dialog-students-group-add-button'
          variant='contained'
          onClick={onAddStudents}
        >
          เพิ่มรายชื่อ
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default DialogStudentGroup;
