import StudentBulkDeleteDialog from '@/components/dialogs/StudentBulkDeleteDialog';
import StudentBulkGraduationDialog from '@/components/dialogs/StudentBulkGraduationDialog';
import StudentDeleteDialog from '@/components/dialogs/StudentDeleteDialog';
import StudentGraduationDialog from '@/components/dialogs/StudentGraduationDialog';
import StudentIndividualPromotionDialog from '@/components/dialogs/StudentIndividualPromotionDialog';
import type { useStudentList } from '@/hooks/features/student';
import ClassroomPromotionDialog from '@/views/apps/settings/classroom/ClassroomPromotionDialog';
import StudentImportResultDialog from '@/views/apps/student/list/components/StudentImportResultDialog';

const StudentListDialogs = ({ list }: { list: ReturnType<typeof useStudentList> }) => (
  <>
    {list.openDeletedConfirm && (
      <StudentDeleteDialog
        open={list.openDeletedConfirm}
        student={list.deletedStudent}
        isDeleting={list.isDeleting}
        onClose={list.handleDeleteCancel}
        onConfirm={list.handleDeleteConfirm}
      />
    )}
    {list.openBulkDeleteConfirm && (
      <StudentBulkDeleteDialog
        open={list.openBulkDeleteConfirm}
        classroomName={list.initClassroom?.name ?? ''}
        studentCount={list.students.length}
        isDeleting={list.isDeletingAll}
        onClose={list.handleBulkDeleteCancel}
        onConfirm={list.handleBulkDeleteConfirm}
      />
    )}
    {list.openGraduationConfirm && (
      <StudentGraduationDialog
        open={list.openGraduationConfirm}
        student={list.graduationStudent}
        isGraduating={list.isGraduating}
        onClose={list.handleGraduationCancel}
        onConfirm={list.handleGraduationConfirm}
      />
    )}
    {list.openBulkGraduationConfirm && (
      <StudentBulkGraduationDialog
        open={list.openBulkGraduationConfirm}
        classroomName={list.initClassroom?.name ?? ''}
        studentCount={list.students.length}
        isGraduating={list.isGraduatingClassroom}
        onClose={list.handleBulkGraduationCancel}
        onConfirm={list.handleBulkGraduationConfirm}
      />
    )}
    {list.openPromoteConfirm && (
      <ClassroomPromotionDialog
        open={list.openPromoteConfirm}
        classrooms={list.classrooms}
        promoteSource={list.promoteSource}
        promoteTarget={list.promoteTarget}
        promotePreview={list.promotePreview}
        isLoadingPreview={list.isLoadingPromotePreview}
        isPromoting={list.isPromoting}
        onSourceChange={list.handlePromoteSourceChange}
        onTargetChange={list.handlePromoteTargetChange}
        onConfirm={list.handlePromoteConfirm}
        onCancel={list.handlePromoteCancel}
      />
    )}
    {list.openIndividualPromoteConfirm && (
      <StudentIndividualPromotionDialog
        open={list.openIndividualPromoteConfirm}
        student={list.promoteStudent}
        classrooms={list.classrooms}
        targetClassroom={list.promoteStudentTarget}
        isPromoting={list.isPromoting}
        onTargetChange={list.handleIndividualPromoteTargetChange}
        onConfirm={list.handleIndividualPromoteConfirm}
        onCancel={list.handleIndividualPromoteCancel}
      />
    )}
    <StudentImportResultDialog
      open={list.openImportResultDialog}
      result={list.importResult}
      onClose={list.handleCloseImportResultDialog}
    />
  </>
);

export default StudentListDialogs;
