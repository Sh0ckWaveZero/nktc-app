import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  AcademicCalendarSettings,
  CalendarEvent,
  CalendarEventFilters,
  CalendarEventInput,
} from '@/types/apps/academic-calendar';

import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { textShade } from '@/@core/theme/textShade';
import type { Permission } from '@/configs/permissions';
import { useAcademicYearStore } from '@/store/academic-year';
import { giveElementsASize, renderWithApp } from '@/test-utils/render-with-app';

import AcademicCalendarPage from '../academic-calendar-page';

const api = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}));
const notifications = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));

vi.mock('@/@core/utils/http', () => ({ default: api }));
vi.mock('react-toastify', () => ({ toast: notifications }));
vi.mock('@/views/apps/calendar/date-field', () => ({
  default: ({
    id,
    label,
    value,
    onChange,
    error,
  }: {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
  }) => (
    <>
      <label htmlFor={id}>{label}</label>
      <input id={id} value={value} onChange={(event) => onChange(event.target.value)} />
      <p>{error}</p>
    </>
  ),
}));

giveElementsASize();

const initialSettings: AcademicCalendarSettings = {
  academicYear: 2569,
  selectedTerm: 1,
  term1Start: '2026-05-11',
  term2Start: '2026-10-26',
  term1Name: 'ภาคเรียนที่ 1/2569',
  term2Name: 'ภาคเรียนที่ 2/2569',
  startWeekOnMonday: true,
};

let savedSettings: AcademicCalendarSettings | null;
let events: CalendarEvent[];

const ALL: Permission[] = ['calendar.read', 'calendar.create', 'calendar.update', 'calendar.delete'];
const renderPage = (permissions: Permission[] = ALL) => renderWithApp(<AcademicCalendarPage />, permissions);

describe('AcademicCalendarPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // อยู่นอกภาคเรียน ปฏิทินจึงเปิดที่วันเปิดเทอม
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-05-01T09:00:00') });
    useAcademicYearStore.getState().setScope(2569, 2569, 1);
    savedSettings = { ...initialSettings };
    events = [];
    api.get.mockImplementation(async (url: string, config?: { params?: CalendarEventFilters }) => {
      if (url === '/academic-calendar/settings') return { data: { settings: savedSettings } };
      if (url === '/academic-calendar/settings/2568') {
        return {
          data: {
            settings: {
              ...initialSettings,
              academicYear: 2568,
              term1Start: '2025-05-12',
              term2Start: '2025-10-27',
              term1Name: 'ปีเก่าเทอม 1',
              term2Name: 'ปีเก่าเทอม 2',
            },
          },
        };
      }
      if (url.startsWith('/academic-calendar/settings/')) return { data: { settings: null } };
      if (url === '/academic-calendar/events') {
        const filters = config?.params;
        const matches = events.filter(
          (event) =>
            (!filters?.from || event.endDate >= filters.from) &&
            (!filters?.to || event.startDate <= filters.to) &&
            (!filters?.startsFrom || event.startDate >= filters.startsFrom),
        );
        return { data: filters?.limit ? matches.slice(0, filters.limit) : matches };
      }
      throw new Error(`Unexpected GET ${url}`);
    });
    api.post.mockImplementation(async (_url: string, event: CalendarEventInput) => {
      const saved = { ...event, id: 'event-1', description: event.description || null };
      events.push(saved);
      return { data: saved };
    });
    api.put.mockImplementation(async (url: string, data: AcademicCalendarSettings | CalendarEventInput) => {
      if (url === '/academic-calendar/settings') {
        savedSettings = data as AcademicCalendarSettings;
        return { data: savedSettings };
      }
      const event = data as CalendarEventInput;
      const saved = { ...event, id: 'event-1', description: event.description || null };
      events = [saved];
      return { data: saved };
    });
    api.delete.mockImplementation(async () => {
      events = [];
      return { data: { success: true } };
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('displays the reference term dates and all 18 weekly rows', async () => {
    renderPage();
    expect(await screen.findAllByText('11 พฤษภาคม 2569')).not.toHaveLength(0);
    expect(screen.getByText('21 สิงหาคม 2569')).toBeInTheDocument();
    expect(screen.getByText('11 กันยายน 2569')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'ตารางสัปดาห์' }));
    expect(within(screen.getByRole('grid', { name: 'ตารางสัปดาห์ภาคเรียน' })).getAllByRole('row')).toHaveLength(19);
    expect(screen.getByText('สิ้นสุด ปวส.')).toBeInTheDocument();
    expect(screen.getByText('สิ้นสุด ปวช.')).toBeInTheDocument();
  });

  it('saves both terms and keeps each term name when switching', async () => {
    renderPage();
    await screen.findByRole('button', { name: 'กำหนดวันเปิดเทอม' });
    fireEvent.click(screen.getByRole('button', { name: 'กำหนดวันเปิดเทอม' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/วันเปิดภาคเรียนที่ 2/), { target: { value: '2026-11-02' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'เทอม 2/2569' }));
    fireEvent.change(within(dialog).getByLabelText(/ชื่อเรียกภาคเรียนนี้/), { target: { value: 'ภาคเรียนพิเศษ 2' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'บันทึก' }));

    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith(
        '/academic-calendar/settings',
        expect.objectContaining({
          selectedTerm: 2,
          term1Start: '2026-05-11',
          term2Start: '2026-11-02',
          term1Name: 'ภาคเรียนที่ 1/2569',
          term2Name: 'ภาคเรียนพิเศษ 2',
        }),
      ),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findAllByText('2 พฤศจิกายน 2569')).not.toHaveLength(0);
  });

  it('loads settings for a previous academic year instead of overwriting them', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'กำหนดวันเปิดเทอม' }));
    const dialog = screen.getByRole('dialog');
    const year = within(dialog).getByLabelText('ปีการศึกษา (พ.ศ.)');
    fireEvent.change(year, { target: { value: '2568' } });
    fireEvent.blur(year);
    await waitFor(() => expect(within(dialog).getByLabelText(/วันเปิดภาคเรียนที่ 1/)).toHaveValue('2025-05-12'));
    expect(within(dialog).getByLabelText(/ชื่อเรียกภาคเรียนนี้/)).toHaveValue('ปีเก่าเทอม 1');
    fireEvent.click(within(dialog).getByRole('button', { name: 'บันทึก' }));
    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith(
        '/academic-calendar/settings',
        expect.objectContaining({
          academicYear: 2568,
          term1Name: 'ปีเก่าเทอม 1',
          term2Name: 'ปีเก่าเทอม 2',
        }),
      ),
    );
  });

  it('lets an administrator configure both terms when no settings exist yet', async () => {
    savedSettings = null;
    renderPage();
    expect(await screen.findByText(/ยังไม่ได้ตั้งค่าภาคเรียน กรุณา/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'กำหนดวันเปิดเทอม' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByLabelText(/วันเปิดภาคเรียนที่ 1/)).toHaveValue('');
    fireEvent.change(within(dialog).getByLabelText(/วันเปิดภาคเรียนที่ 1/), { target: { value: '2026-05-11' } });
    fireEvent.change(within(dialog).getByLabelText(/วันเปิดภาคเรียนที่ 2/), { target: { value: '2026-10-26' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'บันทึก' }));
    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith(
        '/academic-calendar/settings',
        expect.objectContaining({
          term1Start: '2026-05-11',
          term2Start: '2026-10-26',
        }),
      ),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('rejects reversed term dates and keeps the dialog open on a save error', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'กำหนดวันเปิดเทอม' }));
    const dialog = screen.getByRole('dialog');
    const term2 = within(dialog).getByLabelText(/วันเปิดภาคเรียนที่ 2/);
    fireEvent.change(term2, { target: { value: '2026-05-10' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'บันทึก' }));
    expect(await within(dialog).findByText('วันเปิดเทอม 2 ต้องหลังวันเปิดเทอม 1')).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();

    api.put.mockRejectedValueOnce(new Error('Network failed'));
    fireEvent.change(term2, { target: { value: '2026-10-26' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'บันทึก' }));
    await waitFor(() => expect(notifications.error).toHaveBeenCalledWith('ไม่สามารถบันทึกการตั้งค่าภาคเรียนได้'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('persists quick term switching and navigates to the selected term', async () => {
    renderPage();
    await screen.findByRole('button', { name: 'เทอม 2' });
    fireEvent.click(screen.getByRole('button', { name: 'เทอม 2' }));
    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith(
        '/academic-calendar/settings',
        expect.objectContaining({
          selectedTerm: 2,
          term1Start: '2026-05-11',
          term2Start: '2026-10-26',
        }),
      ),
    );
    expect(await screen.findAllByText('26 ตุลาคม 2569')).not.toHaveLength(0);
  });

  it('updates the preview and saves when Monday alignment is disabled', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'กำหนดวันเปิดเทอม' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/วันเปิดภาคเรียนที่ 1/), { target: { value: '2026-05-13' } });
    fireEvent.click(within(dialog).getByRole('switch', { name: 'เริ่มนับสัปดาห์ใหม่ทุกวันจันทร์' }));
    expect(await within(dialog).findByText('25 สิงหาคม 2569')).toBeInTheDocument();
    expect(within(dialog).getByText('15 กันยายน 2569')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'บันทึก' }));
    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith(
        '/academic-calendar/settings',
        expect.objectContaining({
          startWeekOnMonday: false,
          term1Start: '2026-05-13',
        }),
      ),
    );
  });

  it('creates, edits, and deletes an event from the selected date', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'เพิ่มกิจกรรม' }));
    let dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/ชื่อกิจกรรม/), { target: { value: 'วันปฐมนิเทศ' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'บันทึกกิจกรรม' }));
    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        '/academic-calendar/events',
        expect.objectContaining({
          title: 'วันปฐมนิเทศ',
          startDate: '2026-05-11',
          endDate: '2026-05-11',
        }),
      ),
    );
    fireEvent.click(await screen.findByRole('button', { name: 'ตัวเลือกของ วันปฐมนิเทศ' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'แก้ไข' }));
    dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/ชื่อกิจกรรม/), { target: { value: 'วันเปิดเรียน' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'บันทึกกิจกรรม' }));
    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith(
        '/academic-calendar/events/event-1',
        expect.objectContaining({
          title: 'วันเปิดเรียน',
        }),
      ),
    );
    fireEvent.click(await screen.findByRole('button', { name: 'ตัวเลือกของ วันเปิดเรียน' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'ลบ' }));
    dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'ลบกิจกรรม' }));
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/academic-calendar/events/event-1'));
    await waitFor(() => expect(screen.queryByText('วันเปิดเรียน')).not.toBeInTheDocument());
  });

  it('hides the unticked event categories from the month and the selected day', async () => {
    events = [
      {
        id: 'a',
        title: 'สอบกลางภาค',
        category: 'exam',
        startDate: '2026-05-11',
        endDate: '2026-05-11',
        description: null,
      },
      {
        id: 'b',
        title: 'ประชุมครู',
        category: 'meeting',
        startDate: '2026-05-11',
        endDate: '2026-05-11',
        description: null,
      },
    ];
    renderPage();
    expect(await screen.findByRole('button', { name: /^11 พฤษภาคม 2569.* 2 กิจกรรม$/ })).toHaveTextContent('สอบกลางภาค');
    fireEvent.click(screen.getByRole('checkbox', { name: 'สอบ' }));
    expect(screen.queryByText('สอบกลางภาค')).not.toBeInTheDocument();
    expect(screen.getAllByText('ประชุมครู')).not.toHaveLength(0);
  });

  it('shows events of the neighbouring days that fill the first and last week', async () => {
    events = [
      {
        id: 'a',
        title: 'วันไหว้ครู',
        category: 'holiday',
        startDate: '2026-06-01',
        endDate: '2026-06-01',
        description: null,
      },
    ];
    renderPage();
    expect(await screen.findByRole('button', { name: '1 มิถุนายน 2569 สัปดาห์ที่ 4 1 กิจกรรม' })).toHaveTextContent('วันไหว้ครู');
  });

  it('starts each week on Sunday, under the matching heading', async () => {
    renderPage();
    const firstDay = await screen.findByRole('button', { name: /^26 เมษายน 2569/ });
    expect(firstDay.parentElement?.firstElementChild).toBe(firstDay);
    expect(firstDay.parentElement?.previousElementSibling?.firstElementChild).toHaveTextContent('อาทิตย์');
  });

  it('marks Saturday and Sunday as weekly holidays without adding events', async () => {
    renderPage();
    const saturday = await screen.findByRole('button', { name: '16 พฤษภาคม 2569 วันหยุดประจำสัปดาห์' });
    expect(screen.getByRole('button', { name: '15 พฤษภาคม 2569' })).toBeInTheDocument();
    fireEvent.click(saturday);
    const red = { color: textShade(appTheme.palette, 'error') };
    expect(screen.getByText('วันหยุดประจำสัปดาห์')).toHaveStyle(red);
    expect(screen.getByText('เสาร์').parentElement).toHaveStyle(red);
    expect(screen.getByText('จันทร์').parentElement).not.toHaveStyle(red);
  });

  it('shows public holidays that cannot be edited or deleted', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /^13 พฤษภาคม 2569.* 1 กิจกรรม$/ }));
    expect(screen.getByText('วันหยุดราชการ')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'ตัวเลือกของ วันพืชมงคล' })).not.toBeInTheDocument();
  });

  it('saves the time, place and participants, and shows them on the day', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'เพิ่มกิจกรรม' }));
    const dialog = within(screen.getByRole('dialog'));
    const fill = (label: string | RegExp, value: string) =>
      fireEvent.change(dialog.getByLabelText(label), { target: { value } });
    fill(/ชื่อกิจกรรม/, 'ประชุมครู');
    fill('เวลาสิ้นสุด', '09:00');
    fireEvent.click(dialog.getByRole('button', { name: 'บันทึกกิจกรรม' }));
    expect(await dialog.findByText('กรุณาระบุเวลาเริ่ม')).toBeInTheDocument();
    fill('เวลาเริ่ม', '10:');
    expect(await dialog.findByText('เวลาไม่ถูกต้อง ใช้รูปแบบ 08:30')).toBeInTheDocument();
    fill('เวลาเริ่ม', '10');
    fireEvent.blur(dialog.getByLabelText('เวลาเริ่ม'));
    expect(dialog.getByLabelText('เวลาเริ่ม')).toHaveValue('10:00');
    expect(await dialog.findByText('เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่ม')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();

    fill('เวลาสิ้นสุด', '12.30');
    fill('สถานที่', 'ห้อง 2');
    fill('ผู้เข้าร่วม', 'ครูทุกคน');
    fireEvent.click(dialog.getByRole('button', { name: 'บันทึกกิจกรรม' }));
    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        '/academic-calendar/events',
        expect.objectContaining({
          startTime: '10:00',
          endTime: '12:30',
          location: 'ห้อง 2',
          participants: 'ครูทุกคน',
        }),
      ),
    );
    const day = within(await screen.findByRole('region', { name: /11 พฤษภาคม/ }));
    expect(await day.findByText('ห้อง 2')).toBeInTheDocument();
    expect(day.getAllByText('2 ชม. 30 นาที')).toHaveLength(2);
  });

  it('checks a file, shows each row, then imports it', async () => {
    const event = { title: 'พิธีไหว้ครู', category: 'activity', startDate: '2026-06-11', endDate: '2026-06-11' };
    const rows = [
      { row: 2, title: 'พิธีไหว้ครู', status: 'ready', event, errors: [] },
      { row: 3, title: 'พิธีไหว้ครู', status: 'duplicate', event, errors: [] },
      { row: 4, title: 'สอบ', status: 'error', event: null, errors: ['วันเริ่มต้นไม่ถูกต้อง'] },
    ];
    api.post.mockImplementation(async (url: string) => ({
      data: url.endsWith('/preview') ? { rows } : { imported: 1, skipped: 2 },
    }));
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'นำเข้าจากไฟล์' }));
    const dialog = screen.getByRole('dialog');
    const input = within(dialog).getByLabelText('ไฟล์กิจกรรม');

    fireEvent.change(input, { target: { files: [new File(['x'], 'events.xlsm')] } });
    expect(notifications.error).toHaveBeenCalledWith('รองรับเฉพาะไฟล์ .xlsx และ .csv');
    expect(api.post).not.toHaveBeenCalled();

    const file = new File(['x'], 'events.csv');
    fireEvent.change(input, { target: { files: [file] } });
    expect(await within(dialog).findByText(/พร้อมนำเข้า 1 จาก 3 แถว/)).toBeInTheDocument();
    expect(within(dialog).getByText('วันเริ่มต้นไม่ถูกต้อง')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledTimes(1);

    fireEvent.click(within(dialog).getByRole('button', { name: 'นำเข้า 1 กิจกรรม' }));
    await waitFor(() => expect(notifications.success).toHaveBeenCalledWith('นำเข้า 1 กิจกรรมแล้ว'));
    const [url, body] = api.post.mock.calls[1];
    expect(url).toBe('/academic-calendar/events/import');
    expect((body as FormData).get('file')).toMatchObject({ name: 'events.csv' });
    expect(await screen.findByRole('button', { name: /^11 มิถุนายน 2569/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows why a file was refused', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'ไม่รับไฟล์นี้เพื่อความปลอดภัย: ไฟล์มีมาโคร' } } });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'นำเข้าจากไฟล์' }));
    fireEvent.change(screen.getByLabelText('ไฟล์กิจกรรม'), { target: { files: [new File(['x'], 'events.xlsx')] } });
    expect(await screen.findByText('ไม่รับไฟล์นี้เพื่อความปลอดภัย: ไฟล์มีมาโคร')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'นำเข้า' })).toBeDisabled();
  });

  it('opens on today while the term is running', async () => {
    vi.setSystemTime(new Date('2026-06-03T09:00:00'));
    renderPage();
    expect(await screen.findByRole('button', { name: /^3 มิถุนายน 2569/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('is read-only without permission, and in a past academic year', async () => {
    const editing = ['กำหนดวันเปิดเทอม', 'นำเข้าจากไฟล์', 'เพิ่มกิจกรรม', 'เทอม 2'];
    const first = renderPage(['calendar.read']);
    await screen.findByRole('button', { name: 'ตารางสัปดาห์' });
    for (const name of editing) expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    first.unmount();

    useAcademicYearStore.getState().setScope(2568, 2569, 1);
    renderPage();
    await screen.findByRole('button', { name: 'ตารางสัปดาห์' });
    for (const name of editing) expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
  });

  it('shows an explicit error when calendar settings cannot be loaded', async () => {
    api.get.mockRejectedValue(new Error('Network failed'));
    renderPage();
    expect(await screen.findByText('ไม่สามารถโหลดการตั้งค่าปฏิทินได้')).toBeInTheDocument();
    expect(screen.queryByText(/ยังไม่ได้ตั้งค่าภาคเรียน กรุณา/)).not.toBeInTheDocument();
  });
});
