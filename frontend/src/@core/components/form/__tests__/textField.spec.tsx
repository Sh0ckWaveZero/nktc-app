import { fireEvent, render, screen } from '@testing-library/react';
import MenuItem from '@mui/material/MenuItem';
import { ThemeProvider } from '@mui/material/styles';
import type { ReactNode } from 'react';
import type { TextFieldProps } from '@mui/material/TextField';
import { describe, expect, it, vi } from 'vitest';

import { appTheme } from '@/@core/theme/__tests__/fixtures';

import { AppTextField } from '../index';

// render and rerender share the same root, so React keeps the DOM nodes of the field under test
const inTheme = (ui: ReactNode) => <ThemeProvider theme={appTheme}>{ui}</ThemeProvider>;
const renderField = (ui: ReactNode) => render(inTheme(ui));

type TextFieldChangeHandler = NonNullable<TextFieldProps['onChange']>;

// Any mock, read only through its recorded calls
type ChangeSpy = { mock: { calls: unknown[][] } };

// MUI passes the event plus its own extra arguments, so only the leading ones are compared
const changedValue = (onChange: ChangeSpy) => onChange.mock.calls.at(-1)?.[0];

describe('AppTextField', () => {
  it('should be full width by default and keep the label as the accessible name', () => {
    const { container } = renderField(
      <AppTextField id='department-name' label='ชื่อแผนก' placeholder='เช่น แผนกวิชาคอมพิวเตอร์' value='' onChange={vi.fn()} />,
    );

    expect(container.querySelector('.MuiTextField-root')).toHaveClass('MuiFormControl-fullWidth');
    expect(screen.getByRole('textbox', { name: 'ชื่อแผนก' })).toHaveAttribute('placeholder', 'เช่น แผนกวิชาคอมพิวเตอร์');
    expect(screen.getByLabelText('ชื่อแผนก')).toHaveAttribute('id', 'department-name');
  });

  it('should allow fullWidth to be turned off', () => {
    const { container } = renderField(<AppTextField label='รหัส' value='' onChange={vi.fn()} fullWidth={false} />);

    expect(container.querySelector('.MuiTextField-root')).not.toHaveClass('MuiFormControl-fullWidth');
  });

  it('should mark a required label with the error-coloured asterisk', () => {
    const { container } = renderField(<AppTextField id='department-code' required label='รหัสแผนก' value='' onChange={vi.fn()} />);

    const asterisk = container.querySelector('.MuiInputLabel-asterisk');
    expect(asterisk).not.toBeNull();
    expect(asterisk).toHaveStyle({ color: appTheme.palette.error.main });
  });

  it.each(['disabled', 'readOnly'])('should tint only the outer surface for %s fields', (mode) => {
    const { container } = renderField(
      <AppTextField
        id='department-code'
        label='รหัสแผนก'
        value='D011'
        disabled={mode === 'disabled'}
        slotProps={{ input: { readOnly: mode === 'readOnly' } }}
      />
    );
    const input = container.querySelector('input');
    expect(input?.readOnly).toBe(mode === 'readOnly');
    expect(input?.disabled).toBe(mode === 'disabled');
    expect(container.querySelector('.MuiInputBase-root')).toHaveStyle({
      backgroundColor: appTheme.palette.action.hover,
    });
    expect(input).not.toHaveStyle({ backgroundColor: appTheme.palette.action.hover });
  });

  it('should force the label to shrink through shrinkLabel without dropping caller inputLabel props', () => {
    const { container } = renderField(
      <AppTextField
        id='full-name'
        label='ชื่อ-นามสกุล'
        value='สมชาย ใจดี'
        onChange={vi.fn()}
        shrinkLabel
        slotProps={{ inputLabel: { className: 'custom-label' } }}
      />,
    );

    const label = container.querySelector('label');
    expect(label).toHaveClass('custom-label');
    expect(label).toHaveAttribute('data-shrink', 'true');
  });

  it('should show a clear button only while the field has a value and clear through onClear', () => {
    const onClear = vi.fn();
    const buildField = (value: string) => (
      <AppTextField id='student-id' label='รหัสนักเรียน' value={value} onChange={vi.fn()} clearable onClear={onClear} />
    );
    const { rerender } = renderField(buildField(''));

    expect(screen.queryByRole('button', { name: 'ล้างรหัสนักเรียน' })).not.toBeInTheDocument();

    rerender(inTheme(buildField('654230001')));
    fireEvent.click(screen.getByRole('button', { name: 'ล้างรหัสนักเรียน' }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'ล้างรหัสนักเรียน' })).toHaveAttribute('id', 'student-id-clear-button');
  });

  it('should clear through onChange with an empty value when onClear is absent', () => {
    const onChange = vi.fn<TextFieldChangeHandler>();
    renderField(<AppTextField id='student-id' label='รหัสนักเรียน' value='654230001' onChange={onChange} clearable />);

    fireEvent.click(screen.getByRole('button', { name: 'ล้างรหัสนักเรียน' }));
    expect(changedValue(onChange)).toHaveProperty('target.value', '');
  });

  it('should keep a caller endAdornment instead of the clear button', () => {
    const endAdornment = <span data-testid='caller-adornment' />;
    renderField(
      <AppTextField
        id='student-id'
        label='รหัสนักเรียน'
        value='654230001'
        onChange={vi.fn()}
        clearable
        slotProps={{ input: { endAdornment } }}
      />,
    );

    expect(screen.queryByRole('button', { name: /ล้าง/ })).not.toBeInTheDocument();
    expect(screen.getByTestId('caller-adornment')).toBeInTheDocument();
  });

  it('should render select options and report the chosen value like a TextField select', () => {
    const onChange = vi.fn<TextFieldChangeHandler>();
    renderField(
      <AppTextField id='department-status' select label='สถานะ' value='active' onChange={onChange}>
        <MenuItem value='active'>เปิดใช้งาน</MenuItem>
        <MenuItem value='inactive'>ปิดใช้งาน</MenuItem>
      </AppTextField>,
    );

    const combobox = screen.getByRole('combobox', { name: 'สถานะ' });
    expect(combobox).toHaveAttribute('id', 'department-status');
    fireEvent.mouseDown(combobox);
    fireEvent.click(screen.getByRole('option', { name: 'ปิดใช้งาน' }));
    expect(changedValue(onChange)).toHaveProperty('target.value', 'inactive');
  });

  it('should stay transparent to Autocomplete renderInput params', () => {
    // โครง `{...params}` ของ Autocomplete: id และ endAdornment มาจากผู้เรียกและต้องไม่ถูกทับ
    const params = {
      id: 'classroom-autocomplete',
      slotProps: {
        input: { endAdornment: <span data-testid='popup-adornment' /> },
        htmlInput: { id: 'classroom-autocomplete', 'aria-activedescendant': 'classroom-option-0' },
      },
    } as const;
    renderField(<AppTextField {...params} label='ห้องเรียน' value='' onChange={vi.fn()} />);

    expect(screen.getByRole('textbox', { name: 'ห้องเรียน' })).toHaveAttribute('id', 'classroom-autocomplete');
    expect(screen.getByTestId('popup-adornment')).toBeInTheDocument();
  });
});
