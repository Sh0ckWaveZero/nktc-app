'use client';

import PageHeader from '@/@core/components/page-header';
import { Grid } from '@mui/material';
import React, { useCallback, useContext, useDeferredValue, useRef, useState } from 'react';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import DialogClassroomGoodnessGroup from '@/views/apps/record-goodness/DialogClassroomGroup';
import DialogStudentGroup from '@/views/apps/record-goodness/DialogStudentsGroup';
import TableHeaderGroup from '@/views/apps/record-goodness/TableHeaderGroup';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { useClassrooms, useStudents } from '@/hooks/queries';
import DialogAddGroup from '@/views/apps/record-badness/DialogAddGroup';
import GroupStudentTable from '@/views/apps/record-goodness/components/GroupStudentTable';
import { toast } from 'react-toastify';
import { AlertCircle } from '@/@core/components/icon/lucide';

export interface DialogTitleProps {
  id: string;
  children?: React.ReactNode;
  onClose: () => void;
}

const RecordBadnessGroupPage = () => {
  const auth = useAuth();
  const { isAdmin } = useRole();
  const ability = useContext(AbilityContext);

  const [students, setStudents] = useState<any>([]);
  const [defaultClassroom, setDefaultClassroom] = useState<any>(null);
  const selectedStudentsRef = useRef<Array<{ id: string }>>([]);
  const [searchValue, setSearchValue] = useState<any>({});
  const deferredValue = useDeferredValue(searchValue);
  const [openSelectStudents, setOpenSelectStudents] = useState(false);
  const [openGoodnessDetail, setOpenGoodnessDetail] = useState(false);
  const [openSelectClassroom, setOpenSelectClassroom] = useState(false);
  const [selectClassrooms, setSelectClassrooms] = useState<any>([]);

  // React Query hooks
  const { data: classrooms = [], isLoading: classroomLoading, error: classroomError } = useClassrooms();
  const { data: studentsList = [], isLoading: studentLoading, error: studentsError } = useStudents(deferredValue);
  const studentsArray = React.useMemo(() => {
    return Array.isArray(studentsList) ? studentsList : (studentsList as any)?.data || [];
  }, [studentsList]);

  // Show error toast if queries fail
  if (classroomError) {
    toast.error('เกิดข้อผิดพลาดในการโหลดห้องเรียน');
  }
  if (studentsError) {
    toast.error((studentsError as any)?.message || 'เกิดข้อผิดพลาดในการค้นหานักเรียน');
  }

  const onSelectStudents = useCallback((e: any, newValue: any) => {
    e.preventDefault();
    selectedStudentsRef.current = newValue;
    setSearchValue({ fullName: null });
  }, []);

  const onSearchStudents = useCallback((event: any, value: any) => {
    setSearchValue({ fullName: value });
  }, []);

  const handleCloseSelectStudents = () => {
    setOpenSelectStudents(false);
  };

  const onHandleClassroomChange = useCallback(
    (e: any, newValue: any) => {
      e.preventDefault();
      setDefaultClassroom(newValue);
      setSearchValue({ classroomId: newValue?.id });
    },
    [setDefaultClassroom],
  );

  const handleAddStudents = useCallback(() => {
    handleCloseSelectStudents();
    const selectedStudents = selectedStudentsRef.current;
    const selectedIds = new Set(selectedStudents.map((student) => student.id));
    const uniqueStudents = students.filter((student: any) => !selectedIds.has(student.id));
    setStudents([...uniqueStudents, ...selectedStudents]);
  }, [students]);

  const handleDeleteStudent = useCallback(
    (id: any) => {
      const newStudents = students.filter((student: any) => student.id !== id);
      setStudents(newStudents);
    },
    [students],
  );

  const onOpenSelectStudents = () => {
    setOpenSelectStudents(true);
  };

  const onOpenSelectClassroom = () => {
    setOpenSelectClassroom(true);
  };

  const handleCloseClassroom = () => {
    setOpenSelectClassroom(false);
  };

  const onOpenGoodnessDetail = () => {
    setOpenGoodnessDetail(true);
  };

  const handleCloseGoodnessDetail = () => {
    setOpenGoodnessDetail(false);
  };

  const onSelectionModelChange = useCallback(
    (newSelection: any) => {
      setSelectClassrooms(newSelection);
    },
    [setSelectClassrooms],
  );

  const onAddClassroom = useCallback(() => {
    handleCloseClassroom();
    setDefaultClassroom(null);

    const validSelectedStudents = Array.isArray(selectClassrooms) ? selectClassrooms.filter((s: any) => s && s.id) : [];

    const selectedIds = new Set(validSelectedStudents.map((student: any) => student.id));

    const currentStudents = Array.isArray(students) ? students : [];
    const uniqueStudents = currentStudents.filter((student: any) => student && !selectedIds.has(student.id));

    setStudents([...uniqueStudents, ...validSelectedStudents]);
    setSearchValue({ classroomId: null });
    setSelectClassrooms([]);
  }, [students, selectClassrooms]);

  const handleSusses = useCallback(() => {
    setStudents([]);
    setDefaultClassroom(null);
    setSearchValue({ fullName: null });
  }, []);

  return (
    ability?.can('read', 'report-badness-group-page') &&
    !isAdmin && (
      <React.Fragment>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          <Grid size={12}>
            <PageHeader
              icon={<AlertCircle />}
              color='error'
              title='บันทึกพฤติกรรมที่ไม่เหมาะสมแบบกลุ่ม'
              facts={[students.length > 0 && `เลือกแล้ว ${students.length} คน`]}
            />
          </Grid>
          <Grid size={12}>
            <TableHeaderGroup
              onOpenClassroom={onOpenSelectClassroom}
              onOpenGoodnessDetail={onOpenGoodnessDetail}
              onOpenSelectStudents={onOpenSelectStudents}
              students={students}
            />
            <GroupStudentTable
              idPrefix='record-badness-group'
              students={students}
              onRemoveStudent={handleDeleteStudent}
            />
          </Grid>
        </Grid>
        <DialogStudentGroup
          handleCloseSelectStudents={handleCloseSelectStudents}
          onAddStudents={handleAddStudents}
          onSearchStudents={onSearchStudents}
          onSelectStudents={onSelectStudents}
          openSelectStudents={openSelectStudents}
          studentLoading={studentLoading}
          studentsList={studentsArray}
        />
        <DialogClassroomGoodnessGroup
          classroomLoading={classroomLoading}
          classrooms={classrooms}
          defaultClassroom={defaultClassroom}
          handleCloseSelectStudents={handleCloseSelectStudents}
          onAddClassroom={onAddClassroom}
          onCloseClassroom={handleCloseClassroom}
          onHandleClassroomChange={onHandleClassroomChange}
          onSelectionModelChange={onSelectionModelChange}
          openSelectClassroom={openSelectClassroom}
          selectClassrooms={selectClassrooms}
          studentLoading={studentLoading}
          studentsList={studentsArray}
        />
        <DialogAddGroup
          onOpen={openGoodnessDetail}
          data={students}
          handleClose={handleCloseGoodnessDetail}
          auth={auth}
          handleSusses={handleSusses}
        />
      </React.Fragment>
    )
  );
};

export default RecordBadnessGroupPage;
