import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select, { type SelectProps } from '@mui/material/Select';

import { JOB_TITLES } from '@/views/apps/teacher/list/constants';

interface JobTitleSelectProps {
  value: string;
  onChange: SelectProps<string>['onChange'];
}

const JobTitleSelect = ({ value, onChange }: JobTitleSelectProps) => (
  <>
    <InputLabel id='jobTitle-label'>ตำแหน่ง</InputLabel>
    <Select id='jobTitle' labelId='jobTitle-label' label='ตำแหน่ง' value={value} onChange={onChange}>
      <MenuItem value=''>
        <em>เลือกตำแหน่ง</em>
      </MenuItem>
      {JOB_TITLES.map((jobTitle) => (
        <MenuItem key={jobTitle} value={jobTitle}>
          {jobTitle}
        </MenuItem>
      ))}
    </Select>
  </>
);

export default JobTitleSelect;
