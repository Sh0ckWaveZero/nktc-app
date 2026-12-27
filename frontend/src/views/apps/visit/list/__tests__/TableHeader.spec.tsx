import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';

import TableHeader from '../TableHeader';

const classrooms = [
  { id: 'classroom-1', name: 'ปวช.1/1' },
  { id: 'classroom-2', name: 'ปวช.2/1' },
];
const ALL_CLASSROOMS_NAME = 'ทุกห้องที่รับผิดชอบ';

type TableHeaderProps = ComponentProps<typeof TableHeader>;

const renderHeader = (overrides: Partial<TableHeaderProps> = {}) => {
  const onClassroomChange = vi.fn();
  const onVisitStatusChange = vi.fn();
  const buildHeader = (props: Partial<TableHeaderProps>) => (
    <ThemeProvider theme={appTheme}>
      <TableHeader
        classroomOptions={classrooms}
        selectedClassroomId={null}
        searchValue=''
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

const openClassroomPicker = async () => {
  fireEvent.keyDown(screen.getByRole('combobox', { name: 'ห้องเรียน' }), { key: 'ArrowDown' });
  return screen.findByRole('option', { name: ALL_CLASSROOMS_NAME });
};

describe('VisitTableHeader', () => {
  it('should show the classroom prompt while no classroom is selected', () => {
    renderHeader();

    expect(screen.getByRole('combobox', { name: 'ห้องเรียน' })).toHaveAttribute('placeholder', 'เลือกห้องที่รับผิดชอบ');
  });

  it('should reset the classroom filter from its "all classrooms" entry', async () => {
    const { onClassroomChange, rerender, buildHeader } = renderHeader();

    fireEvent.click(await openClassroomPicker());
    expect(onClassroomChange).toHaveBeenLastCalledWith(null);

    rerender(buildHeader({ selectedClassroomId: 'classroom-1' }));
    await openClassroomPicker();
    fireEvent.click(await screen.findByRole('option', { name: 'ปวช.2/1' }));
    expect(onClassroomChange).toHaveBeenLastCalledWith(classrooms[1]);
  });

  it('should keep a real classroom from taking the place of the "all classrooms" entry', async () => {
    renderHeader({ classroomOptions: [...classrooms, { id: '__all__', name: 'ห้องปลอม' }] });

    await openClassroomPicker();

    expect(screen.getAllByRole('option', { name: ALL_CLASSROOMS_NAME })).toHaveLength(1);
    expect(screen.queryByRole('option', { name: 'ห้องปลอม' })).not.toBeInTheDocument();
  });

  it('should reset the status filter through its "all" option and offer no clear button', () => {
    const { onVisitStatusChange } = renderHeader({ visitStatusFilter: 'recorded' });
    const statusBox = screen.getByRole('combobox', { name: 'สถานะบันทึก' }).closest('.MuiInputBase-root') as HTMLElement;

    expect(within(statusBox).getByText('บันทึกแล้ว')).toBeInTheDocument();
    expect(within(statusBox).queryAllByRole('button', { hidden: true })).toHaveLength(0);

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'สถานะบันทึก' }));
    fireEvent.click(screen.getByRole('option', { name: 'ทุกสถานะ' }));
    expect(onVisitStatusChange).toHaveBeenCalledWith('all');
  });
});
