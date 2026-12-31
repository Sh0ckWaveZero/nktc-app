import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';

import FacetFilter from '../FacetFilter';

it('always keeps one value when it is required', () => {
  const onChange = vi.fn();
  render(
    <ThemeProvider theme={appTheme}>
      <FacetFilter
        id='type-filter'
        label='ประเภท'
        required
        options={[
          { value: 'CLUB', label: 'ชมรม' },
          { value: 'SCOUT', label: 'ลูกเสือ' },
        ]}
        value={['CLUB']}
        onChange={onChange}
      />
    </ThemeProvider>,
  );

  fireEvent.click(screen.getByRole('button', { name: /ประเภท/ }));
  expect(screen.queryByText('ล้างตัวกรอง')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('menuitemradio', { name: 'ชมรม' }));
  expect(onChange).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: /ประเภท/, hidden: true }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'ลูกเสือ' }));
  expect(onChange).toHaveBeenCalledWith(['SCOUT']);
});

it('shows a single department icon per group and keeps classroom options selectable after searching', () => {
  const onChange = vi.fn();
  const groupIcon = <img alt='ไอคอนแผนก' src='/department.png' />;
  render(
    <ThemeProvider theme={appTheme}>
      <FacetFilter
        id='classroom'
        label='ห้องเรียน'
        single
        options={['1', '2'].map((value) => ({ value, label: 'IT-' + value, group: 'สารสนเทศ', groupIcon }))}
        value={[]}
        onChange={onChange}
      />
    </ThemeProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: /ห้องเรียน/ }));
  expect(screen.getAllByAltText('ไอคอนแผนก')).toHaveLength(1);
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'IT-2' } });
  expect(screen.queryByText('IT-1')).not.toBeInTheDocument();
  expect(screen.getByText('สารสนเทศ')).toContainElement(screen.getByAltText('ไอคอนแผนก'));
  fireEvent.click(screen.getByRole('option', { name: 'IT-2' }));
  expect(onChange).toHaveBeenCalledWith(['2']);
});
