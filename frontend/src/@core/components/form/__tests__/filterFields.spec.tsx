import { fireEvent, render, screen, within } from '@testing-library/react';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import { ThemeProvider } from '@mui/material/styles';
import type { ReactNode } from 'react';
import type { TextFieldProps } from '@mui/material/TextField';
import { describe, expect, it, vi } from 'vitest';

import { Close } from '@/@core/components/icon/lucide';
import { appTheme } from '@/@core/theme/__tests__/fixtures';

import { AppFilterTextField } from '../index';

// render and rerender share the same root, so React keeps the DOM nodes of the field under test
const inTheme = (ui: ReactNode) => <ThemeProvider theme={appTheme}>{ui}</ThemeProvider>;
const renderField = (ui: ReactNode) => render(inTheme(ui));

// The path of MUI's built-in ArrowDropDown: the solid triangle of the mockup, not an outline icon
const SOLID_CHEVRON_PATH = 'M7 10l5 5 5-5z';
const INTERACTIVE_ROLES = ['combobox', 'textbox', 'button'] as const;
type TextFieldChangeHandler = NonNullable<TextFieldProps['onChange']>;

// Any mock, read only through its recorded calls
type ChangeSpy = { mock: { calls: unknown[][] } };

const querySolidChevron = (container: HTMLElement) => container.querySelector(`path[d="${SOLID_CHEVRON_PATH}"]`);

// MUI passes the event plus its own extra arguments, so only the leading ones are compared
const changedValue = (onChange: ChangeSpy) => onChange.mock.calls.at(-1)?.[0];

const expectEveryControlToHaveId = () => {
  const controls = INTERACTIVE_ROLES.flatMap((role) => screen.queryAllByRole(role));

  expect(controls.length).toBeGreaterThan(0);
  for (const control of controls) {
    expect(control, `${control.tagName} without id`).toHaveAttribute('id');
  }
};

describe('AppFilterTextField', () => {
  it('should keep the label as the accessible name and show the prompt inside the box', () => {
    renderField(
      <AppFilterTextField id='student-id' label='รหัสนักเรียน' placeholder='รหัสนักเรียน' value='' onChange={vi.fn()} />,
    );

    expect(screen.getByRole('textbox', { name: 'รหัสนักเรียน' })).toHaveAttribute('placeholder', 'รหัสนักเรียน');
    expect(screen.getByLabelText('รหัสนักเรียน')).toHaveAttribute('id', 'student-id');
    expectEveryControlToHaveId();
  });

  it('should render a shrunken label so the placeholder stays visible', () => {
    const { container } = renderField(
      <AppFilterTextField id='student-id' label='รหัสนักเรียน' placeholder='รหัสนักเรียน' value='' onChange={vi.fn()} />,
    );

    expect(container.querySelector('label')).toHaveAttribute('data-shrink', 'true');
  });

  it('should keep consumer inputLabel props while forcing shrink', () => {
    const { container } = renderField(
      <AppFilterTextField
        id='student-id'
        label='รหัสนักเรียน'
        placeholder='รหัสนักเรียน'
        value=''
        onChange={vi.fn()}
        slotProps={{ inputLabel: { className: 'custom-filter-label' } }}
      />,
    );

    const label = container.querySelector('label');
    expect(label).toHaveClass('custom-filter-label');
    expect(label).toHaveAttribute('data-shrink', 'true');
  });

  it('should keep a clear button for a typed value', () => {
    const onClear = vi.fn();
    renderField(
      <AppFilterTextField
        id='student-id'
        label='รหัสนักเรียน'
        placeholder='รหัสนักเรียน'
        value='654230001'
        onChange={vi.fn()}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position='end'>
                <IconButton
                  id='clear-student-id-button'
                  size='small'
                  edge='end'
                  disableRipple
                  aria-label='ล้างรหัสนักเรียน'
                  onClick={onClear}
                >
                  <Close fontSize='small' />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'ล้างรหัสนักเรียน' }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expectEveryControlToHaveId();
  });

  it('should show the prompt inside a select while its value is empty, then the chosen option', () => {
    const onChange = vi.fn<TextFieldChangeHandler>();
    const buildDepartmentSelect = (value: string) => (
      <AppFilterTextField
        id='department-filter'
        select
        label='แผนก'
        placeholder='แผนก'
        value={value}
        onChange={onChange}
      >
        <MenuItem value='all'>ทุกแผนก</MenuItem>
        <MenuItem value='electric'>ช่างไฟฟ้า</MenuItem>
      </AppFilterTextField>
    );
    const { container, rerender } = renderField(buildDepartmentSelect(''));

    expect(within(screen.getByRole('combobox', { name: 'แผนก' })).getByText('แผนก')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'แผนก' }));
    fireEvent.click(screen.getByRole('option', { name: 'ช่างไฟฟ้า' }));
    expect(changedValue(onChange)).toHaveProperty('target.value', 'electric');

    rerender(inTheme(buildDepartmentSelect('electric')));
    const combobox = screen.getByRole('combobox', { name: 'แผนก' });
    expect(within(combobox).getByText('ช่างไฟฟ้า')).toBeInTheDocument();
    expect(within(combobox).queryByText('แผนก')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('button', { hidden: true })).toHaveLength(0);
    expect(querySolidChevron(container)).not.toBeNull();
  });
});
