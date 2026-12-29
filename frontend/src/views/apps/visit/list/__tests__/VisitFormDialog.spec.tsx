import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TeacherVisitStudentRow } from '@/hooks/queries/useVisits';
import VisitFormDialog from '../VisitFormDialog';

const hoisted = vi.hoisted(() => ({ createVisit: vi.fn(), updateVisit: vi.fn() }));

vi.mock('@/hooks/queries/useVisits', () => ({
  useCreateVisit: () => ({ mutateAsync: hoisted.createVisit, isPending: false }),
  useUpdateVisit: () => ({ mutateAsync: hoisted.updateVisit, isPending: false }),
}));

const row = {
  id: 'row-1',
  studentKey: 'key-1',
  studentId: '6601',
  fullName: 'สมชาย ใจดี',
  classroomId: 'room-1',
  classroomName: 'ปวช.1',
  visitId: 'visit-1',
  visitDate: '2026-06-15T00:00:00.000Z',
  visitNo: 1,
  academicYear: '2569',
  visitStatus: 'recorded',
  images: ['https://files.test/a.png', '', ''],
  visitMap: null,
  visitDetail: {
    note: 'keep',
    sdqAssessments: [{ version: 'old' }],
    mapData: { coordinates: '13.75, 100.5', latitude: 13.75, longitude: 100.5, placeLabel: 'บ้าน' },
  },
} as unknown as TeacherVisitStudentRow;

const input = (id: string) => document.getElementById(id) as HTMLInputElement;

describe('VisitFormDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hoisted.updateVisit.mockResolvedValue({});
  });

  it('prefills the saved visit and saves it without the SDQ snapshot', async () => {
    const onClose = vi.fn();
    render(<VisitFormDialog open row={row} onClose={onClose} />);

    await waitFor(() => expect(input('visit-map-input').value).toBe('https://www.google.com/maps?q=13.75,100.5'));
    expect(input('visit-map-place-label').value).toBe('บ้าน');
    expect(document.getElementById('visit-map-coordinates')).toHaveTextContent('13.75, 100.5');
    expect(document.getElementById('visit-image-thumbnail-1')).not.toBeNull();
    expect(document.getElementById('visit-image-thumbnail-2')).toBeNull();

    const save = document.getElementById('visit-record-save-button') as HTMLButtonElement;
    await waitFor(() => expect(save.disabled).toBe(false));
    fireEvent.click(save);

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    const { visitId, params } = hoisted.updateVisit.mock.calls[0][0];
    expect(visitId).toBe('visit-1');
    expect(params).toMatchObject({
      studentKey: 'key-1',
      visitDate: '2026-06-15',
      images: ['https://files.test/a.png', '', ''],
      visitMap: 'https://www.google.com/maps?q=13.75,100.5',
      visitDetail: { note: 'keep', mapData: { placeLabel: 'บ้าน', coordinates: '13.75, 100.5' } },
    });
    expect(params.visitDetail).not.toHaveProperty('sdqAssessments');
  });

  it('blocks saving map details that have no readable location', async () => {
    render(<VisitFormDialog open row={{ ...row, visitDetail: null }} onClose={vi.fn()} />);
    fireEvent.change(input('visit-map-landmark'), { target: { value: 'ข้างวัด' } });
    const save = document.getElementById('visit-record-save-button') as HTMLButtonElement;
    await waitFor(() => expect(save.disabled).toBe(false));
    fireEvent.click(save);

    expect(await screen.findAllByText('กรุณาวางลิงก์ Google Maps หรือกรอกพิกัดรูปแบบ lat,lng')).toHaveLength(2);
    expect(hoisted.updateVisit).not.toHaveBeenCalled();
  });
});
