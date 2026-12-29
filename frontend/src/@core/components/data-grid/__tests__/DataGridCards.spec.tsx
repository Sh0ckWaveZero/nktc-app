import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import type { GridColDef } from '@mui/x-data-grid';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';

import AppDataGrid from '../AppDataGrid';

const onEdit = vi.fn();

const columns: GridColDef[] = [
  { field: 'studentId', headerName: 'รหัสนักเรียน' },
  { field: 'fullName', headerName: 'ชื่อ-นามสกุล' },
  {
    field: 'actions',
    headerName: 'จัดการ',
    renderCell: ({ row }) => <button onClick={() => onEdit(row.id)}>แก้ไข {row.fullName}</button>,
  },
];

const rows = Array.from({ length: 12 }, (_, index) => ({
  id: index + 1,
  studentId: `66${index + 1}`,
  fullName: `นักเรียน ${index + 1}`,
}));

const setNarrow = (narrow: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: narrow && query.includes('max-width'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));

describe('AppDataGrid on a narrow screen', () => {
  beforeEach(() => setNarrow(true));
  afterEach(() => {
    vi.unstubAllGlobals();
    onEdit.mockClear();
  });

  const renderGrid = (props = {}) =>
    render(
      <ThemeProvider theme={appTheme}>
        <AppDataGrid
          rows={rows}
          columns={columns}
          initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
          {...props}
        />
      </ThemeProvider>,
    );

  it('keeps the card short and opens the details and row actions in a panel', () => {
    renderGrid();

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(screen.getByText('นักเรียน 1')).toBeInTheDocument();
    expect(screen.getByText('661')).toBeInTheDocument();
    expect(screen.queryByText('รหัสนักเรียน')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'แก้ไข นักเรียน 3' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'นักเรียน 3' }));
    const panel = within(screen.getByRole('dialog'));
    expect(panel.getByText('รหัสนักเรียน')).toBeInTheDocument();
    expect(panel.getByText('663')).toBeInTheDocument();

    fireEvent.click(panel.getByRole('button', { name: 'แก้ไข นักเรียน 3' }));
    expect(onEdit).toHaveBeenCalledWith(3);
  });

  it('puts the action on the card when the page asks for it', () => {
    renderGrid({ card: { trailing: 'actions' } });

    fireEvent.click(screen.getByRole('button', { name: 'แก้ไข นักเรียน 3' }));
    expect(onEdit).toHaveBeenCalledWith(3);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('hands the tap to a page that has its own detail dialog', () => {
    const onOpenRow = vi.fn();
    renderGrid({ card: { onOpenRow } });

    fireEvent.click(screen.getByRole('button', { name: 'นักเรียน 3' }));
    expect(onOpenRow).toHaveBeenCalledWith(3);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('pages through the rest of the rows', () => {
    renderGrid();
    expect(screen.queryByText('นักเรียน 11')).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button').at(-1)!);
    expect(screen.getByText('นักเรียน 11')).toBeInTheDocument();
    expect(screen.queryByText('นักเรียน 1')).not.toBeInTheDocument();
  });

  it('ticks rows from a checkbox on each card instead of a grid that has to scroll', () => {
    const onRowSelectionModelChange = vi.fn();
    renderGrid({ checkboxSelection: true, onRowSelectionModelChange });

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'นักเรียน 3' }));

    expect(onRowSelectionModelChange).toHaveBeenCalledTimes(1);
    const [model] = onRowSelectionModelChange.mock.calls[0];
    expect(model.type).toBe('include');
    expect([...model.ids]).toEqual([3]);
  });

  it('unticks a ticked row and leaves the rows of other pages alone', () => {
    const onRowSelectionModelChange = vi.fn();
    renderGrid({
      checkboxSelection: true,
      rowSelectionModel: { type: 'include', ids: new Set([2, 11]) },
      onRowSelectionModelChange,
    });
    const second = screen.getByRole('checkbox', { name: 'นักเรียน 2' });

    expect(second).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'เลือกทุกแถวในหน้านี้' })).toBePartiallyChecked();
    fireEvent.click(second);

    const [model] = onRowSelectionModelChange.mock.calls[0];
    expect([...model.ids]).toEqual([11]);
  });

  it('ticks and clears every row of the page from the header checkbox', () => {
    const onRowSelectionModelChange = vi.fn();
    renderGrid({ checkboxSelection: true, onRowSelectionModelChange });
    const selectPage = screen.getByRole('checkbox', { name: 'เลือกทุกแถวในหน้านี้' });

    fireEvent.click(selectPage);
    expect([...onRowSelectionModelChange.mock.calls[0][0].ids]).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

    renderGrid({
      checkboxSelection: true,
      onRowSelectionModelChange,
      rowSelectionModel: { type: 'include', ids: new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) },
    });
    expect(screen.getAllByRole('checkbox', { name: 'เลือกทุกแถวในหน้านี้' })[1]).toBeChecked();
  });

  it('titles the card with the column that holds the name', () => {
    render(
      <ThemeProvider theme={appTheme}>
        <AppDataGrid
          rows={[{ id: 1, runningNumber: 1, firstName: 'นายเก่ง ทดสอบ', classroomName: 'ปวช.1/1' }]}
          columns={[
            { field: 'runningNumber', headerName: 'ลำดับ' },
            { field: 'firstName', headerName: 'ชื่อ' },
            { field: 'classroomName', headerName: 'ชั้นเรียน' },
          ]}
        />
      </ThemeProvider>,
    );
    const item = screen.getByRole('listitem');

    expect(within(item).getByRole('button', { name: 'นายเก่ง ทดสอบ' })).toBeInTheDocument();
    expect(within(item).getByText('ปวช.1/1')).toBeInTheDocument();
  });

  it('keeps inline columns on the card and leaves out the panel they make redundant', () => {
    const onTick = vi.fn();
    render(
      <ThemeProvider theme={appTheme}>
        <AppDataGrid
          rows={[{ id: 1, fullName: 'นักเรียน 1' }]}
          columns={[
            { field: 'fullName', headerName: 'ชื่อ' },
            {
              field: 'present',
              headerName: 'มาเรียน',
              renderHeader: () => <button>เลือกทั้งหมด</button>,
              renderCell: () => <button onClick={onTick}>ติ๊ก</button>,
            },
          ]}
          card={{ subtitle: [], inline: ['present'] }}
        />
      </ThemeProvider>,
    );
    fireEvent.click(within(screen.getByRole('listitem')).getByRole('button', { name: 'ติ๊ก' }));

    expect(onTick).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'เลือกทั้งหมด' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'นักเรียน 1' })).toBeNull();
  });

  it('stays a table when cards are turned off', () => {
    renderGrid({ disableCards: true });
    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).toBeNull();
  });
});
