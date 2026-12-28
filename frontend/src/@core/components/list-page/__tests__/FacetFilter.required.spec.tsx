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
