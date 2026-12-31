import Box from '@mui/material/Box';
import type { HTMLAttributes, Key } from 'react';

import { renderOptionGroup } from '@/@core/components/list-page/option-group';
import DepartmentIcon from '@/components/department-icon';

interface Department {
  name?: string | null;
  icon?: string | null;
}

interface Room {
  id?: string;
  department?: Department | null;
  name?: string | null;
  classroomId?: string | null;
}

const optionIcon = (department: Department | null | undefined, fallback = '') => (
  <DepartmentIcon size={24} name={department?.name || fallback} icon={department?.icon} />
);

/** สร้างตัวเลือกแผนกสำหรับ FacetFilter */
export const departmentOption = (department: Department & { id: string; name: string }) => ({
  value: department.id,
  label: department.name,
  icon: optionIcon(department),
});

/** รองรับรายงานที่ส่งเฉพาะชื่อห้องเรียนพร้อมชื่อสาขา */
export const classroomOption = (room: Room & { name: string }, value: string) => ({
  value,
  label: room.name,
  icon: optionIcon(room.department, room.name),
});

/** แสดงหัวแผนกครั้งเดียวต่อกลุ่มห้องเรียน */
export const renderDepartmentGroup = (rooms: readonly Room[]) =>
  renderOptionGroup((group) => optionIcon(rooms.find((room) => room.department?.name === group)?.department, group));

/** วาดตัวเลือกห้องเรียนสำหรับการย้ายและเลื่อนชั้น */
export const renderClassroomOption = ({ key, ...props }: HTMLAttributes<HTMLLIElement> & { key: Key }, room: Room) => (
  <Box component='li' key={key} {...props} sx={{ gap: 2 }}>
    {optionIcon(room.department, room.name ?? '')}
    {room.name ?? room.classroomId ?? ''}
  </Box>
);
