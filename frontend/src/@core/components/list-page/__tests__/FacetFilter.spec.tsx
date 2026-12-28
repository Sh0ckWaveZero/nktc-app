import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import FacetFilter from '../FacetFilter';

const manyOptions = Array.from({ length: 12 }, (_, index) => ({
  value: `room-${index + 1}`,
  label: `ห้อง ${index + 1}`,
  group: index < 6 ? 'ช่างยนต์' : 'บัญชี',
}));

const renderFilter = (value: string[], options = manyOptions, single = false) => {
  const onChange = vi.fn();
  render(
    <ThemeProvider theme={appTheme}>
      <FacetFilter id='room' label='ห้องเรียน' options={options} value={value} onChange={onChange} single={single} />
    </ThemeProvider>,
  );
  return onChange;
};

describe('FacetFilter', () => {
  it('searches a long list and selects the match', () => {
    const onChange = renderFilter([]);
    fireEvent.click(screen.getByRole('button', { name: 'ห้องเรียน' }));

    fireEvent.change(screen.getByRole('combobox', { name: 'ค้นหาห้องเรียน' }), { target: { value: 'ห้อง 12' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    fireEvent.click(screen.getByRole('option', { name: 'ห้อง 12' }));

    expect(onChange).toHaveBeenCalledWith(['room-12']);
  });

  it('keeps the filter when the search text is erased', () => {
    const onChange = renderFilter(['room-2']);
    fireEvent.click(screen.getByRole('button', { name: /^ห้องเรียน\s*ห้อง 2$/ }));
    const input = screen.getByRole('combobox', { name: 'ค้นหาห้องเรียน' });

    fireEvent.change(input, { target: { value: 'ห้อง' } });
    fireEvent.change(input, { target: { value: '' } });

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('option', { name: 'ห้อง 2' })).toHaveAttribute('aria-selected', 'true');
  });

  it('adds and removes values while the menu stays open', () => {
    const onChange = renderFilter(['room-1'], manyOptions.slice(0, 3));
    fireEvent.click(screen.getByRole('button', { name: /^ห้องเรียน\s*ห้อง 1$/ }));

    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'ห้อง 3' }));
    expect(onChange).toHaveBeenLastCalledWith(['room-1', 'room-3']);

    fireEvent.click(screen.getByRole('menuitemcheckbox', { name: 'ห้อง 1' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('replaces the value when only one can be picked', () => {
    const onChange = renderFilter(['room-1'], manyOptions.slice(0, 3), true);
    fireEvent.click(screen.getByRole('button', { name: /^ห้องเรียน\s*ห้อง 1$/ }));

    fireEvent.click(screen.getByRole('menuitemradio', { name: 'ห้อง 3' }));

    expect(onChange).toHaveBeenCalledWith(['room-3']);
  });

  it('shows a count instead of labels when many values are picked', () => {
    renderFilter(['room-1', 'room-2', 'room-3']);

    expect(screen.getByRole('button', { name: /เลือก 3 รายการ/ })).toBeInTheDocument();
  });
});
