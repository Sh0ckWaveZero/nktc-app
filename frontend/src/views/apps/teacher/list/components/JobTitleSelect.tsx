import MenuItem from '@mui/material/MenuItem';
import { AppTextField } from '@/@core/components/form';
import type { TextFieldProps } from '@mui/material/TextField';
import { JOB_TITLES } from '@/views/apps/teacher/list/constants';

interface JobTitleSelectProps {
  value: string;
  onChange: TextFieldProps['onChange'];
}

const JobTitleSelect = ({ value, onChange }: JobTitleSelectProps) => (
  <AppTextField id='jobTitle' select label='ตำแหน่ง' value={value} onChange={onChange}>
    <MenuItem value=''>
      <em>เลือกตำแหน่ง</em>
    </MenuItem>
    {JOB_TITLES.map((jobTitle) => (
      <MenuItem key={jobTitle} value={jobTitle}>
        {jobTitle}
      </MenuItem>
    ))}
  </AppTextField>
);

export default JobTitleSelect;
