import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';

import TableHeader from '../TableHeader';

const classrooms = [
  { id: 'classroom-1', name: 'ปวช.1/1' },
  { id: 'classroom-2', name: 'ปวช.2/1' },
];

type TableHeaderProps = ComponentProps<typeof TableHeader>;

const renderHeader = (overrides: Partial<TableHeaderProps> = {}) => {
  const onClassroomChange = vi.fn();
  const onVisitStatusChange = vi.fn();
  const buildHeader = (props: Partial<TableHeaderProps>) => (
    <ThemeProvider theme={appTheme}>
      <TableHeader
        classroomOptions={classrooms}
        selectedClassroomIds={[]}
        searchValue=''
        statusCounts={{ all: 5, pending: 2, recorded: 3 }}
        visitStatusFilter='all'
        onClassroomChange={onClassroomChange}
        onSearchChange={vi.fn()}
        onVisitStatusChange={onVisitStatusChange}
        {...props}
      />
    </ThemeProvider>
  );
  const view = render(buildHeader(overrides));

  return { ...view, onClassroomChange, onVisitStatusChange, buildHeader };
};

describe('VisitTableHeader', () => {
  it('leaves the counts out while they are loading', () => {
    renderHeader({ isLoading: true, statusCounts: { all: 0, pending: 0, recorded: 0 } });

    expect(screen.queryByText(/\(0\)/)).not.toBeInTheDocument();
  });

  it('should filter by the classroom picked from the menu', async () => {
    const { onClassroomChange } = renderHeader();

    fireEvent.click(screen.getByRole('button', { name: 'ห้องเรียน' }));
    fireEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'ปวช.2/1' }));

    expect(onClassroomChange).toHaveBeenLastCalledWith(['classroom-2']);
  });

  it('should switch between the statuses and show how many each has', () => {
    const { onVisitStatusChange } = renderHeader();

    fireEvent.click(screen.getByRole('button', { name: 'รอบันทึก (2)' }));

    expect(onVisitStatusChange).toHaveBeenLastCalledWith('pending');
  });

  it('should show the selected classroom and go back to every classroom when it is cleared', () => {
    const { onClassroomChange } = renderHeader({ selectedClassroomIds: ['classroom-1'] });

    fireEvent.click(screen.getByRole('button', { name: /^ห้องเรียน\s*ปวช\.1\/1$/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'ล้างตัวกรอง' }));

    expect(onClassroomChange).toHaveBeenLastCalledWith([]);
  });

  it('should offer a reset only while something is filtered, and clear everything with it', () => {
    const { onClassroomChange, rerender, buildHeader } = renderHeader();
    expect(screen.queryByRole('button', { name: 'รีเซ็ต' })).not.toBeInTheDocument();

    rerender(buildHeader({ selectedClassroomIds: ['classroom-1'] }));
    fireEvent.click(screen.getByRole('button', { name: 'รีเซ็ต' }));

    expect(onClassroomChange).toHaveBeenLastCalledWith([]);
  });
});
