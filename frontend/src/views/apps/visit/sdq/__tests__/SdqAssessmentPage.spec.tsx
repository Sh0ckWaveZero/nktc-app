import { fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SdqAssessmentPage from '../SdqAssessmentPage';
import { SDQ_SUBSCALE_ORDER } from '../sdq-constants';
import { getSubscaleQuestions } from '../sdq-scoring';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { ThemeProvider } from '@mui/material/styles';

const hoisted = vi.hoisted(() => ({
  save: vi.fn(),
  student: {
    id: 'row-1',
    studentKey: 'key-1',
    studentId: '6601',
    fullName: 'สมชาย ใจดี',
    classroomId: 'room-1',
    classroomName: 'ปวช.1',
    visitDetail: null,
  },
}));

vi.mock('@/hooks/useAuth', () => {
  const auth = {
    user: { id: 'teacher-1', role: 'Teacher', teacherOnClassroom: ['room-1'] },
    loading: false,
    isInitialized: true,
  };
  return { useAuth: () => auth };
});
vi.mock('@/hooks/queries/useVisits', () => {
  const query = { data: [hoisted.student], isLoading: false, isFetching: false };
  return { useTeacherVisitStudents: () => query, useAddSdqAssessment: () => ({ mutateAsync: hoisted.save }) };
});
vi.mock('@/@core/components/data-grid/AppDataGrid', () => ({
  default: ({
    rows,
    columns,
  }: {
    rows: Array<{ id: string }>;
    columns: Array<{ field: string; renderCell?: (params: { row: object }) => React.ReactNode }>;
  }) => (
    <div>
      {rows.map((row) => (
        <div key={row.id}>{columns.find(({ field }) => field === 'actions')?.renderCell?.({ row })}</div>
      ))}
    </div>
  ),
}));

const click = (id: string) => fireEvent.click(document.getElementById(id) as HTMLElement);
const saveButton = () => document.getElementById('sdq-save-result-button') as HTMLButtonElement;

const completeAssessment = () => {
  let displayNumber = 0;
  SDQ_SUBSCALE_ORDER.forEach((key, step) => {
    getSubscaleQuestions(key).forEach(({ number }) => {
      displayNumber += 1;
      expect(document.getElementById(`sdq-question-label-${number}`)?.textContent).toMatch(
        new RegExp(`^${displayNumber}\\.`),
      );
      click(`sdq-question-${number}-option-1`);
    });
    click(step < SDQ_SUBSCALE_ORDER.length - 1 ? 'sdq-step-next-button' : 'sdq-calculate-button');
  });
  expect(displayNumber).toBe(25);
};

describe('SdqAssessmentPage', () => {
  it('saves a result once and allows saving again only after a new assessment', async () => {
    hoisted.save.mockResolvedValue({});
    render(
      <ThemeProvider theme={appTheme}>
        <SdqAssessmentPage />
      </ThemeProvider>,
    );
    click('sdq-row-options-row-1');
    click('sdq-assess-row-button-row-1');
    completeAssessment();

    click('sdq-save-result-button');
    await waitFor(() => expect(saveButton().textContent).toBe('บันทึกแล้ว'));
    expect(saveButton().disabled).toBe(true);
    click('sdq-save-result-button');
    expect(hoisted.save).toHaveBeenCalledTimes(1);
    expect(hoisted.save.mock.calls[0][0]).toMatchObject({
      studentKey: 'key-1',
      assessment: { assessedBy: 'teacher-1' },
    });

    click('sdq-reset-button');
    completeAssessment();
    expect(saveButton().disabled).toBe(false);
    // Answering all 25 questions twice is slow when the whole suite runs.
  }, 30_000);
});
