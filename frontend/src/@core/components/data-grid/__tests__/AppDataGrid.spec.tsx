import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import AppDataGrid from '../AppDataGrid';

const columns = [{ field: 'name', headerName: 'ชื่อ', width: 200 }];
const rows = Array.from({ length: 30 }, (_, index) => ({ id: index, name: `แถว ${index + 1}` }));

const renderGrid = (props = {}) =>
  render(
    <ThemeProvider theme={appTheme}>
      <AppDataGrid disableVirtualization rows={rows} columns={columns} {...props} />
    </ThemeProvider>,
  );

describe('AppDataGrid', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('min-width'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('pages through the rows with the shared pager', async () => {
    renderGrid({ initialState: { pagination: { paginationModel: { page: 0, pageSize: 25 } } } });

    expect(await screen.findByText('1-25 จาก 30')).toBeInTheDocument();
    expect(screen.getByText('หน้า 1 จาก 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ไปหน้าก่อนหน้า' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'ไปหน้าถัดไป' }));

    expect(await screen.findByText('26-30 จาก 30')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ไปหน้าถัดไป' })).toBeDisabled();
  });

  it('shows every row when the page size is "all"', async () => {
    renderGrid({
      pageSizeOptions: [10, { value: -1, label: 'ทั้งหมด' }],
      initialState: { pagination: { paginationModel: { page: 0, pageSize: -1 } } },
    });

    expect(await screen.findByText('1-30 จาก 30')).toBeInTheDocument();
    expect(screen.getByText('หน้า 1 จาก 1')).toBeInTheDocument();
  });

  it('keeps the other default slots when a page replaces one', async () => {
    renderGrid({ rows: [], slots: { noRowsOverlay: () => <p>ยังไม่มีรายการ</p> } });

    expect(await screen.findByText('ยังไม่มีรายการ')).toBeInTheDocument();
    expect(screen.getByText('0-0 จาก 0')).toBeInTheDocument();
  });

  it('names the row checkboxes and passes no unknown props to the page', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderGrid({ rows: rows.slice(0, 2), checkboxSelection: true });

    const [selectAll, firstRow] = await screen.findAllByRole('checkbox');
    expect(selectAll).toHaveAccessibleName();
    expect(firstRow).toHaveAccessibleName();
    fireEvent.click(firstRow);
    expect(firstRow).toBeChecked();
    expect(consoleError.mock.calls.flat().join(' ')).not.toContain('inputProps');
    consoleError.mockRestore();
  });
});
