import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import { type TeacherVisitStudentRow, useAddSdqAssessment } from '@/hooks/queries/useVisits';
import { SDQ_QUESTIONS } from '@/views/apps/visit/sdq/sdq-constants';
import {
  buildSdqRecord,
  calculateSdqResult,
  countAnswered,
  type SdqAnswers,
  type SdqAssessmentResult,
} from '@/views/apps/visit/sdq/sdq-scoring';

export const useSdqAssessment = () => {
  const { user } = useAuth();
  const addSdqAssessment = useAddSdqAssessment();
  const [selectedStudent, setSelectedStudent] = useState<TeacherVisitStudentRow | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [answers, setAnswers] = useState<SdqAnswers>({});
  const [result, setResult] = useState<SdqAssessmentResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const resetAnswers = useCallback(() => {
    setAnswers({});
    setResult(null);
    setActiveStep(0);
  }, []);

  const selectStudent = useCallback(
    (student: TeacherVisitStudentRow | null) => {
      setSelectedStudent(student);
      resetAnswers();
    },
    [resetAnswers],
  );

  const answerQuestion = useCallback((questionNumber: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [questionNumber]: value }));
  }, []);

  const calculateResult = () => {
    if (countAnswered(answers) !== SDQ_QUESTIONS.length) {
      toast.error('กรุณาตอบคำถามให้ครบทุกข้อ');
      return;
    }

    setResult(calculateSdqResult(answers));
    setIsSaved(false);
  };

  const saveResult = async () => {
    if (!selectedStudent || !result || !user) {
      return;
    }

    setIsSaving(true);

    try {
      const userId = user.id ?? '';
      const record = buildSdqRecord(answers, result, userId);
      await addSdqAssessment.mutateAsync({ studentKey: selectedStudent.studentKey, assessment: record });
      setIsSaved(true);

      toast.success('บันทึกผลประเมิน SDQ สำเร็จ');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดในการบันทึก';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    selectedStudent,
    selectStudent,
    activeStep,
    setActiveStep,
    answers,
    answerQuestion,
    result,
    calculateResult,
    isSaving,
    isSaved,
    saveResult,
    resetAnswers,
  };
};
