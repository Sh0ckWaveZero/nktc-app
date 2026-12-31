import type { ComponentType, ReactNode } from 'react';
import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';

import ActivityCheckInReportPage from '../activity-check-in/ActivityCheckInReportPage';
import FlagpoleDailyReportPage from '../activity-check-in/daily/ActivityCheckInDailyReportPage';
import CheckInReportPage from '../check-in/CheckInReportPage';
import ActivityDailyReportPage from '../check-in/daily/CheckInDailyReportPage';
import { appTheme } from '@/@core/theme/__tests__/fixtures';

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() }));
const auth = vi.hoisted(() => ({
  user: { id: 'user-1', role: 'Teacher', teacherOnClassroom: ['room-a'], teacher: { id: 'teacher-1' } },
}));

const settledToasts = vi.hoisted((): string[] => []);

vi.mock('@/@core/utils/http', () => ({ default: http, http }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('@/hooks/useRole', () => ({ useRole: () => ({ isAdmin: false }) }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  redirect: vi.fn(),
  usePathname: () => '/apps/reports/check-in',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('react-toastify', () => ({
  toast: {
    promise: (promise: Promise<unknown>) => {
      promise.then(
        () => settledToasts.push('success'),
        () => settledToasts.push('error'),
      );
      return promise;
    },
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
    dismiss: vi.fn(),
  },
}));
vi.mock('@/@core/components/avatar', () => ({ default: () => null }));
vi.mock('@/@core/components/mui/chip', () => ({ default: ({ label }: { label: string }) => <span>{label}</span> }));
vi.mock('@/@core/components/mui/date-picker-thai', () => ({
  default: ({ onChange }: { onChange: (date: Date) => void }) => (
    <>
      <button onClick={() => onChange(new Date(2026, 11, 1))}>pick-1</button>
      <button onClick={() => onChange(new Date(2026, 11, 2))}>pick-2</button>
    </>
  ),
}));

interface TestColumn {
  field: string;
  renderHeader?: () => ReactNode;
  renderCell?: (params: { row: { id: string } }) => ReactNode;
}

vi.mock('@mui/x-data-grid', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@mui/x-data-grid')>()),
  DataGrid: ({ columns, rows }: { columns: TestColumn[]; rows: { id: string }[] }) => (
    <div>
      {columns.map((column) => (
        <span key={column.field}>{column.renderHeader?.()}</span>
      ))}
      {rows.map((row) => (
        <div key={row.id} data-testid={`row-${row.id}`}>
          {columns.map((column) => (
            <span key={column.field}>{column.renderCell?.({ row })}</span>
          ))}
        </div>
      ))}
    </div>
  ),
}));

const student = (id: string, status = 'normal') => ({
  id,
  studentId: `100${id}`,
  status,
  user: { account: { title: 'นาย', firstName: `ชื่อ${id}`, lastName: 'สกุล' } },
});

const CLASSROOMS = [
  { id: 'room-a', name: 'ห้อง A', students: [student('1'), student('2'), student('3', 'internship')] },
  { id: 'room-b', name: 'ห้อง B', students: [student('4')] },
];

const dailyRow = (id: string, checkInStatus: string) => ({
  id,
  student: { id, studentId: `100${id}`, status: 'normal' },
  account: { title: 'นาย', firstName: `ชื่อ${id}`, lastName: 'สกุล' },
  teacher: { account: { title: 'ครู', firstName: 'ใจดี', lastName: 'มาก' } },
  checkInStatus,
});

const isClassroomRequest = (url: string) => /classrooms-and-students/.test(url);
const isDailyRequest = (url: string) => /daily-report/.test(url);

let respondDaily: (url: string) => unknown;
let respondSaved: (url: string) => unknown;

const byId = (id: string) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing #${id}`);
  return element;
};

// ตัวเลือกแก้ไขอยู่ในเมนู ••• และยังปิดอยู่ระหว่างโหลดข้อมูล
const openEditableRowMenu = async (editId: string) => {
  await waitFor(() => byId(`row-options-${editId}-1`));
  fireEvent.click(byId(`row-options-${editId}-1`));
  await waitFor(() => expect(byId(`${editId}-1`)).not.toHaveAttribute('aria-disabled'));
};

const renderPage = (Page: ComponentType, subject: string) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={appTheme}>
        <AbilityContext.Provider value={buildAbilityFor('Teacher', subject)}>
          <Page />
        </AbilityContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
};

// หน้าบันทึกใช้ช่องเลือกของฟอร์ม ส่วนหน้ารายงานใช้ FacetFilter
const chooseOption = (label: string, option: string) => {
  const field = screen.queryByRole('combobox', { name: new RegExp(label) });
  if (field) {
    fireEvent.mouseDown(field);
    fireEvent.click(screen.getByRole('option', { name: option }));
    return;
  }

  fireEvent.click(screen.getByRole('button', { name: new RegExp(label) }));
  fireEvent.click(
    screen.queryByRole('option', { name: option }) ?? screen.getByRole('menuitemradio', { name: option }),
  );
};

beforeEach(() => {
  vi.clearAllMocks();
  settledToasts.length = 0;
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  respondDaily = () => [];
  respondSaved = () => null;
  http.get.mockImplementation(async (url: string) => {
    if (isClassroomRequest(url)) return { data: CLASSROOMS };
    if (isDailyRequest(url)) return { data: await respondDaily(url) };
    return { data: await respondSaved(url) };
  });
  http.post.mockResolvedValue({ data: {} });
  http.patch.mockResolvedValue({ data: {} });
  http.delete.mockResolvedValue({ data: {} });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('activity check-in entry', () => {
  const open = async () => {
    renderPage(ActivityCheckInReportPage, 'activity-check-in-page');
    await waitFor(() => byId('activity-checkin-present-1'));
    fireEvent.click(screen.getByText('pick-1'));
    await waitFor(() => byId('activity-checkin-present-1'));
  };

  it('sends one record when save is pressed twice, and allows a retry after a failure', async () => {
    let failSave = () => {};
    http.post.mockImplementationOnce(() => new Promise((_, reject) => (failSave = () => reject(new Error('500')))));
    await open();
    fireEvent.click(byId('activity-checkin-students-table-cell-present-1'));
    fireEvent.click(byId('activity-checkin-students-table-cell-present-2'));
    fireEvent.click(byId('checkin-save-button'));
    fireEvent.click(byId('checkin-save-button'));

    expect(byId('checkin-save-button')).toBeDisabled();
    await waitFor(() => expect(http.post).toHaveBeenCalledTimes(1));
    failSave();
    await waitFor(() => expect(byId('checkin-save-button')).toBeEnabled());
    fireEvent.click(byId('checkin-save-button'));
    await waitFor(() => expect(http.post).toHaveBeenCalledTimes(2));
  });

  it('posts the ticked students, note, date and activity type, without interns', async () => {
    await open();
    chooseOption('ประเภทกิจกรรม', 'กิจกรรมลูกเสือ');
    await waitFor(() => byId('activity-checkin-present-1'));

    fireEvent.click(byId('activity-checkin-students-table-cell-present-1'));
    expect(byId('checkin-save-button')).toBeDisabled();
    fireEvent.click(byId('activity-checkin-students-table-cell-present-3'));
    fireEvent.click(byId('activity-checkin-students-table-cell-present-2'));
    fireEvent.click(byId('activity-checkin-students-table-cell-absent-2'));
    fireEvent.change(byId('checkin-note-input'), { target: { value: '  ฝนตก ' } });
    fireEvent.click(byId('checkin-save-button'));

    await waitFor(() => expect(http.post).toHaveBeenCalledTimes(1));
    expect(http.post.mock.calls[0][1]).toEqual({
      teacherId: 'teacher-1',
      classroomId: 'room-a',
      present: ['1'],
      absent: ['2'],
      checkInDate: '2026-12-01',
      status: '1',
      activityType: 'SCOUT',
      note: 'ฝนตก',
    });
  });

  it('selects and clears every student from the column header', async () => {
    await open();
    const header = byId('activity-checkin-students-table-header-cell-present');
    fireEvent.click(header);
    expect(byId('activity-checkin-present-2')).toBeChecked();
    expect(byId('activity-checkin-present-3')).not.toBeChecked();
    fireEvent.click(header);
    expect(byId('activity-checkin-present-2')).not.toBeChecked();
  });

  it('does not carry ticks over to another classroom', async () => {
    await open();
    fireEvent.click(byId('activity-checkin-students-table-header-cell-present'));
    chooseOption('ห้องเรียน', 'ห้อง B');
    await waitFor(() => byId('activity-checkin-present-4'));
    expect(byId('checkin-save-button')).toBeDisabled();
    fireEvent.click(byId('activity-checkin-students-table-cell-absent-4'));
    fireEvent.click(byId('checkin-save-button'));

    await waitFor(() => expect(http.post).toHaveBeenCalledTimes(1));
    expect(http.post.mock.calls[0][1]).toMatchObject({ classroomId: 'room-b', present: [], absent: ['4'] });
  });

  it('shows a saved record and locks it', async () => {
    respondSaved = (url) => ({
      classroomId: 'room-a',
      activityType: 'CLUB',
      checkInDate: /date=(\d{4}-\d{2}-\d{2})/.exec(url)?.[1],
      present: ['2'],
      absent: ['1'],
      note: 'บันทึกแล้ว',
    });
    await open();
    await waitFor(() => expect(byId('activity-checkin-present-2')).toBeChecked());
    expect(byId('activity-checkin-absent-1')).toBeChecked();
    expect(byId('checkin-note-input')).toHaveValue('บันทึกแล้ว');
    expect(document.getElementById('checkin-save-button')).toBeNull();
  });

  it('ignores a record that belongs to another date', async () => {
    respondSaved = () => ({
      classroomId: 'room-a',
      activityType: 'CLUB',
      checkInDate: '2020-01-01',
      present: ['1', '2'],
      absent: [],
    });
    await open();
    expect(byId('activity-checkin-present-2')).not.toBeChecked();
    expect(byId('checkin-save-button')).toBeDisabled();
  });
});

describe('flagpole check-in entry', () => {
  it('posts one bucket per status for the chosen date', async () => {
    renderPage(CheckInReportPage, 'check-in-page');
    await waitFor(() => byId('checkin-present-1'));
    fireEvent.click(screen.getByText('pick-1'));
    await waitFor(() => byId('checkin-present-1'));

    fireEvent.click(byId('checkin-students-table-cell-present-1'));
    fireEvent.click(byId('checkin-students-table-cell-late-1'));
    fireEvent.click(byId('checkin-students-table-cell-leave-2'));
    fireEvent.click(byId('checkin-students-table-cell-internship-3'));
    expect(byId('checkin-status-1')).toHaveTextContent('มาสาย');
    fireEvent.click(byId('checkin-save-button'));

    await waitFor(() => expect(http.post).toHaveBeenCalledTimes(1));
    expect(http.post.mock.calls[0][1]).toMatchObject({
      teacherId: 'teacher-1',
      classroomId: 'room-a',
      present: [],
      absent: [],
      late: ['1'],
      leave: ['2'],
      internship: ['3'],
      checkInDate: '2026-12-01',
    });
  });
});

describe.each([
  {
    name: 'activity daily report',
    Page: ActivityDailyReportPage,
    subject: 'daily-check-in-report-activity-page',
    editId: 'edit-activity-check-in-button',
    deleteId: 'delete-activity-check-in-confirm-button',
    buckets: { present: ['2'], absent: ['1'] },
    updated: { present: ['2', '1'], absent: [] },
    created: { present: ['1'], absent: [] },
    extra: { activityType: 'CLUB' },
  },
  {
    name: 'flagpole daily report',
    Page: FlagpoleDailyReportPage,
    subject: 'report-check-in-daily-page',
    editId: 'edit-flagpole-check-in-button',
    deleteId: 'delete-flagpole-check-in-confirm-button',
    buckets: { present: ['2'], absent: ['1'], late: ['5'], leave: [], internship: ['3'] },
    updated: { present: ['2', '1'], absent: [], late: ['5'], leave: [], internship: ['3'] },
    created: { present: ['1'], absent: [], late: [], leave: [], internship: [] },
    extra: {},
  },
])('$name', ({ Page, subject, editId, deleteId, buckets, updated, created, extra }) => {
  const report = (date: string) => ({ id: `report-${date}`, checkInDate: date, ...buckets, ...extra });
  const respondWithReport = (url: string) => {
    const date = /start-date\/([^/]+)/.exec(url)?.[1] ?? '';
    return [{ id: 'room-a', students: [dailyRow('1', 'absent')], reportCheckIn: report(date) }];
  };

  const open = async () => {
    renderPage(Page, subject);
    await waitFor(() => screen.getByTestId('row-1'));
    fireEvent.click(screen.getByText('pick-1'));
    await waitFor(() => expect(http.get.mock.lastCall?.[0]).toContain('/start-date/2026-12-01/'));
    await openEditableRowMenu(editId);
  };

  const markPresent = async () => {
    fireEvent.click(byId(`${editId}-1`));
    const drawer = await screen.findByRole('dialog');
    fireEvent.click(within(drawer).getAllByRole('radio')[0]);
    fireEvent.click(within(drawer).getByRole('button', { name: 'บันทึกข้อมูล' }));
  };

  it('patches the record of the shown date', async () => {
    respondDaily = respondWithReport;
    await open();
    await act(async () => {});
    const requestsBeforeSave = http.get.mock.calls.length;
    await markPresent();

    await waitFor(() => expect(http.patch).toHaveBeenCalledTimes(1));
    expect(http.patch.mock.calls[0][0]).toContain('/report-2026-12-01/daily-report');
    expect(http.patch.mock.calls[0][1]).toEqual({ ...report('2026-12-01'), ...updated, updateBy: 'user-1' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(http.get.mock.calls.length).toBe(requestsBeforeSave + 1);
  });

  it('reports a rejected update as a failure and keeps the drawer open', async () => {
    respondDaily = respondWithReport;
    http.patch.mockRejectedValue(new Error('500'));
    await open();
    await markPresent();

    await waitFor(() => expect(settledToasts).toEqual(['error']));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('reports a rejected create as a failure', async () => {
    respondDaily = () => [{ id: 'room-a', students: [dailyRow('1', 'notCheckIn')], reportCheckIn: null }];
    http.post.mockRejectedValue(new Error('409'));
    await open();
    await markPresent();

    await waitFor(() => expect(settledToasts).toEqual(['error']));
  });

  it('reports a rejected delete as a failure', async () => {
    respondDaily = respondWithReport;
    http.delete.mockRejectedValue(new Error('500'));
    await open();
    fireEvent.click(byId('delete-daily-check-in-button'));
    fireEvent.click(byId(deleteId));

    await waitFor(() => expect(settledToasts).toEqual(['error']));
  });

  it('sends one update when save is pressed twice', async () => {
    respondDaily = respondWithReport;
    let finishSave = () => {};
    http.patch.mockImplementation(() => new Promise((resolve) => (finishSave = () => resolve({ data: {} }))));
    await open();
    await markPresent();
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'บันทึกข้อมูล' }));

    await waitFor(() => expect(http.patch).toHaveBeenCalledTimes(1));
    finishSave();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('creates a record when the date has none', async () => {
    respondDaily = () => [{ id: 'room-a', students: [dailyRow('1', 'notCheckIn')], reportCheckIn: null }];
    await open();
    await act(async () => {});
    await markPresent();

    await waitFor(() => expect(http.post).toHaveBeenCalledTimes(1));
    expect(http.post.mock.calls[0][1]).toEqual({
      teacherId: 'teacher-1',
      classroomId: 'room-a',
      ...created,
      ...extra,
      checkInDate: '2026-12-01',
      status: '1',
    });
  });

  it('deletes the record of the shown date', async () => {
    respondDaily = respondWithReport;
    await open();
    await waitFor(() => expect(byId('delete-daily-check-in-button')).toBeEnabled());
    await act(async () => {});
    fireEvent.click(byId('delete-daily-check-in-button'));
    fireEvent.click(byId(deleteId));

    await waitFor(() => expect(http.delete).toHaveBeenCalledTimes(1));
    expect(http.delete.mock.calls[0][0]).toMatch(/\/report-2026-12-01$/);
  });

  it('keeps the newest date when an older request answers last', async () => {
    let answerFirstDate = () => {};
    respondDaily = (url) => {
      if (!url.includes('/start-date/2026-12-01/')) return respondWithReport(url);
      return new Promise((resolve) => {
        answerFirstDate = () => resolve(respondWithReport(url));
      });
    };
    renderPage(Page, subject);
    await waitFor(() => screen.getByTestId('row-1'));
    fireEvent.click(screen.getByText('pick-1'));
    await waitFor(() => expect(http.get.mock.lastCall?.[0]).toContain('/start-date/2026-12-01/'));
    fireEvent.click(screen.getByText('pick-2'));
    await waitFor(() => expect(http.get.mock.lastCall?.[0]).toContain('/start-date/2026-12-02/'));
    await act(async () => {});
    await act(async () => answerFirstDate());
    await openEditableRowMenu(editId);
    await markPresent();

    await waitFor(() => expect(http.patch).toHaveBeenCalledTimes(1));
    expect(http.patch.mock.calls[0][0]).toContain('/report-2026-12-02/daily-report');
  });
});
