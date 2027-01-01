import Box from '@mui/material/Box';
import DepartmentIcon from '@/components/department-icon';

interface Department {
  name?: string | null;
  icon?: string | null;
}

/** แสดงชื่อและไอคอนใน MenuItem และค่าที่เลือก */
export const DepartmentLabel = ({ department }: { department: Department }) => (
  <Box
    component='span'
    sx={{ display: 'inline-flex', alignItems: 'center', gap: 2, verticalAlign: 'middle', minWidth: 0 }}
  >
    <DepartmentIcon size={24} name={department?.name || ''} icon={department?.icon} />
    <Box component='span' sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
      {department.name}
    </Box>
  </Box>
);
