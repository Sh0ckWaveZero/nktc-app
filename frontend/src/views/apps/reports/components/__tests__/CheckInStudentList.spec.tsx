import { useState, type ReactElement } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render as renderPlain, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';
import { HowToRegOutlined, PersonOffOutlined } from '@/@core/components/icon/lucide';

import CheckInStudentList from '../CheckInStudentList';
import type { CheckInRow, CheckInStatusColumn } from '../CheckInStatusGrid';

const render = (ui: ReactElement) => renderPlain(<ThemeProvider theme={appTheme}>{ui}</ThemeProvider>);

const STATUSES: CheckInStatusColumn[] = [
  { field: 'present', label: 'เข้าร่วม', color: 'success', status: 'มาเรียน', icon: HowToRegOutlined },
  { field: 'absent', label: 'ไม่เข้าร่วม', color: 'error', status: 'ขาดเรียน', icon: PersonOffOutlined },
];

const createRow = (id: string, row: Partial<CheckInRow> = {}): CheckInRow => ({
  id,
  studentId: `68${id}`,
  fullName: `นักเรียน ${id}`,
  avatar: {},
  isLocked: false,
  ...row,
});

const ROWS = ['1', '2', '3'].map((id) => createRow(id));

/** Keeps one status per student, like the pages do. */
const Harness = ({ rows = ROWS, initial = {} }: { rows?: CheckInRow[]; initial?: Record<string, string> }) => {
  const [chosen, setChosen] = useState<Record<string, string>>(initial);
  const idsOf = (field: string) => new Set(Object.keys(chosen).filter((id) => chosen[id] === field));

  return (
    <CheckInStudentList
      idPrefix='checkin'
      rows={rows}
      statuses={STATUSES}
      checkedIds={{ present: idsOf('present'), absent: idsOf('absent') }}
      loading={false}
      canPickRandom
      onToggle={(field, id) => setChosen((current) => ({ ...current, [id]: current[id] === field ? '' : field }))}
    />
  );
};

const statusButton = (label: string, id: string) => screen.getByRole('button', { name: `${label}: นักเรียน ${id}` });

describe('CheckInStudentList', () => {
  it('marks one status per student and counts who is done', () => {
    render(<Harness />);

    fireEvent.click(statusButton('เข้าร่วม', '1'));
    fireEvent.click(statusButton('ไม่เข้าร่วม', '1'));

    expect(statusButton('เข้าร่วม', '1')).toHaveAttribute('aria-pressed', 'false');
    expect(statusButton('ไม่เข้าร่วม', '1')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('เช็คแล้ว 1/3 คน')).toBeInTheDocument();
  });

  it('fills only the students that are left', () => {
    render(<Harness />);

    fireEvent.click(statusButton('ไม่เข้าร่วม', '2'));
    fireEvent.click(screen.getByRole('button', { name: 'ที่เหลือเข้าร่วม' }));

    expect(statusButton('ไม่เข้าร่วม', '2')).toHaveAttribute('aria-pressed', 'true');
    expect(statusButton('เข้าร่วม', '1')).toHaveAttribute('aria-pressed', 'true');
    expect(statusButton('เข้าร่วม', '3')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('มาเรียน 2 คน')).toBeInTheDocument();
    expect(screen.getByText('ขาดเรียน 1 คน')).toBeInTheDocument();
  });

  it('lists only the students that are left when asked to', () => {
    render(<Harness initial={{ 1: 'present' }} />);

    fireEvent.click(screen.getByRole('button', { name: 'แสดงนักเรียนที่รอเช็คชื่อ' }));

    expect(within(screen.getByRole('list', { name: 'รายชื่อนักเรียน' })).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.queryByText('นักเรียน 1')).not.toBeInTheDocument();
  });

  it('calls a random student who has no status yet', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<Harness initial={{ 1: 'present' }} />);

    fireEvent.click(screen.getByRole('button', { name: 'สุ่มเรียกชื่อ' }));

    expect(within(screen.getByRole('list', { name: 'นักเรียนที่สุ่มได้' })).getByText('นักเรียน 2')).toBeInTheDocument();
    expect(screen.getAllByText('นักเรียน 2')).toHaveLength(1);
    vi.restoreAllMocks();
  });

  it('shows the statuses without buttons once locked', () => {
    render(
      <Harness
        rows={[createRow('1', { isLocked: true }), createRow('2', { isLocked: true, lockedLabel: 'ฝึกงาน' })]}
        initial={{ 1: 'present' }}
      />,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('มาเรียน')).toBeInTheDocument();
    expect(screen.getByText('ฝึกงาน')).toBeInTheDocument();
  });
});
