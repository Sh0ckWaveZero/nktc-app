import { fireEvent, render, screen, within } from '@testing-library/react';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import TextField from '@mui/material/TextField';
import { ThemeProvider } from '@mui/material/styles';
import type { ReactNode } from 'react';
import type { AutocompleteProps } from '@mui/material/Autocomplete';
import type { SelectProps } from '@mui/material/Select';
import type { TextFieldProps } from '@mui/material/TextField';
import { describe, expect, it, vi } from 'vitest';

import { Close } from '@/@core/components/icon/lucide';
import { appTheme } from '@/@core/theme/__tests__/fixtures';

import { AppFilterAutocomplete, AppFilterFormControl, AppFilterSelect, AppFilterTextField } from '../index';

// render and rerender share the same root, so React keeps the DOM nodes of the field under test
const inTheme = (ui: ReactNode) => <ThemeProvider theme={appTheme}>{ui}</ThemeProvider>;
const renderField = (ui: ReactNode) => render(inTheme(ui));

// The path of MUI's built-in ArrowDropDown: the solid triangle of the mockup, not an outline icon
const SOLID_CHEVRON_PATH = 'M7 10l5 5 5-5z';
const INTERACTIVE_ROLES = ['combobox', 'textbox', 'button'] as const;
// The app theme runs MUI in Thai, so its built-in clear control is named เคลียร์; consumers name theirs ล้าง…
const CLEAR_BUTTON_NAME = /เคลียร์|ล้าง|clear/i;

type TextFieldChangeHandler = NonNullable<TextFieldProps['onChange']>;
type SelectChangeHandler = NonNullable<SelectProps<string>['onChange']>;

// Any mock, read only through its recorded calls
type ChangeSpy = { mock: { calls: unknown[][] } };

const querySolidChevron = (container: HTMLElement) => container.querySelector(`path[d="${SOLID_CHEVRON_PATH}"]`);

// MUI passes the event plus its own extra arguments, so only the leading ones are compared
const changedValue = (onChange: ChangeSpy) => onChange.mock.calls.at(-1)?.[0];
const changedSelection = (onChange: ChangeSpy) => onChange.mock.calls.at(-1)?.slice(1, 3);

const expectEveryControlToHaveId = () => {
  const controls = INTERACTIVE_ROLES.flatMap((role) => screen.queryAllByRole(role));

  expect(controls.length).toBeGreaterThan(0);
  for (const control of controls) {
    expect(control, `${control.tagName} without id`).toHaveAttribute('id');
  }
};

const openList = (control: HTMLElement) => fireEvent.keyDown(control, { key: 'ArrowDown' });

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

describe('AppFilterSelect', () => {
  const buildStatusSelect = (value: string, onChange: SelectChangeHandler) => (
    <AppFilterFormControl id='student-status-form-control' fullWidth size='small'>
      <InputLabel id='student-status-label' shrink>
        สถานะนักเรียน
      </InputLabel>
      <AppFilterSelect
        id='student-status-select'
        labelId='student-status-label'
        placeholder='สถานะนักเรียน'
        value={value}
        onChange={onChange}
        displayEmpty
        input={<OutlinedInput size='small' label='สถานะนักเรียน' notched />}
      >
        <MenuItem value=''>ทุกสถานะ</MenuItem>
        <MenuItem value='กำลังศึกษา'>เรียนอยู่</MenuItem>
      </AppFilterSelect>
    </AppFilterFormControl>
  );

  it('should keep the label as the accessible name of the combobox', () => {
    renderField(buildStatusSelect('', vi.fn<SelectChangeHandler>()));

    expect(screen.getByLabelText('สถานะนักเรียน')).toHaveAttribute('role', 'combobox');
    expect(screen.getByRole('combobox', { name: 'สถานะนักเรียน' })).toHaveAttribute('id', 'student-status-select');
    expectEveryControlToHaveId();
  });

  it('should show its placeholder while the value is empty and the option text once a value is set', () => {
    const onChange = vi.fn<SelectChangeHandler>();
    const { rerender } = renderField(buildStatusSelect('', onChange));
    expect(within(screen.getByRole('combobox', { name: 'สถานะนักเรียน' })).getByText('สถานะนักเรียน')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'สถานะนักเรียน' }));
    fireEvent.click(screen.getByRole('option', { name: 'เรียนอยู่' }));
    expect(changedValue(onChange)).toHaveProperty('target.value', 'กำลังศึกษา');

    rerender(inTheme(buildStatusSelect('กำลังศึกษา', onChange)));
    const combobox = screen.getByRole('combobox', { name: 'สถานะนักเรียน' });
    expect(within(combobox).getByText('เรียนอยู่')).toBeInTheDocument();
    expect(within(combobox).queryByText('สถานะนักเรียน')).not.toBeInTheDocument();
  });

  it('should reset through the "all" option and offer no clear control', () => {
    const onChange = vi.fn<SelectChangeHandler>();
    const { container } = renderField(buildStatusSelect('กำลังศึกษา', onChange));
    const combobox = screen.getByRole('combobox', { name: 'สถานะนักเรียน' });

    expect(screen.queryAllByRole('button', { hidden: true })).toHaveLength(0);
    expect(querySolidChevron(container)).not.toBeNull();

    fireEvent.mouseDown(combobox);
    fireEvent.click(screen.getByRole('option', { name: 'ทุกสถานะ' }));
    expect(changedValue(onChange)).toHaveProperty('target.value', '');
  });
});

describe('AppFilterAutocomplete', () => {
  const classrooms = [
    { id: 'c1', name: 'ปวช.1/1' },
    { id: 'c2', name: 'ปวช.2/1' },
  ];
  type Classroom = (typeof classrooms)[number];
  type ClassroomChangeHandler = NonNullable<AutocompleteProps<Classroom, false, boolean, false>['onChange']>;

  const buildClassroomPicker = (pickerProps: {
    value: Classroom | null;
    onChange: ClassroomChangeHandler;
    disableClearable?: boolean;
  }) => (
    <AppFilterAutocomplete
      id='classroom'
      fullWidth
      value={pickerProps.value}
      options={classrooms}
      onChange={pickerProps.onChange}
      disableClearable={pickerProps.disableClearable}
      getOptionLabel={(option) => option.name}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      renderInput={(params) => (
        <AppFilterTextField
          {...params}
          size='small'
          label='ห้องเรียน'
          placeholder='ห้องเรียน/แผนก/ภาค'
          slotProps={{ ...params.slotProps, inputLabel: { shrink: true } }}
        />
      )}
      noOptionsText='ไม่พบข้อมูล'
    />
  );

  const openClassroomList = async () => {
    openList(screen.getByRole('combobox'));
    return screen.findByRole('option', { name: 'ปวช.1/1' });
  };

  it('should keep the label as the accessible name of its control and show the prompt', () => {
    renderField(buildClassroomPicker({ value: null, onChange: vi.fn<ClassroomChangeHandler>() }));

    // MUI decides which element carries the id, so the label only has to resolve to the combobox
    expect(screen.getByLabelText('ห้องเรียน')).toBe(screen.getByRole('combobox', { name: 'ห้องเรียน' }));
    expect(screen.getByRole('combobox')).toHaveAttribute('placeholder', 'ห้องเรียน/แผนก/ภาค');
    expectEveryControlToHaveId();
  });

  it('should offer no clear control once a value is chosen and keep the chevron', async () => {
    const onChange = vi.fn<ClassroomChangeHandler>();
    const { container, rerender } = renderField(buildClassroomPicker({ value: null, onChange }));

    fireEvent.click(await openClassroomList());
    expect(changedSelection(onChange)).toEqual([classrooms[0], 'selectOption']);

    rerender(inTheme(buildClassroomPicker({ value: classrooms[0], onChange })));

    // Only the chevron button is left, and it is named by the component id
    const [popupButton, ...otherButtons] = screen.getAllByRole('button', { hidden: true });
    expect(otherButtons).toHaveLength(0);
    expect(popupButton).toHaveAttribute('id', 'classroom-popup-button');
    expect(querySolidChevron(container)).not.toBeNull();
    expectEveryControlToHaveId();
  });

  it('should reset a chosen value with the Escape key', async () => {
    const onChange = vi.fn<ClassroomChangeHandler>();
    const { rerender } = renderField(buildClassroomPicker({ value: null, onChange }));

    fireEvent.click(await openClassroomList());
    rerender(inTheme(buildClassroomPicker({ value: classrooms[0], onChange })));
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });

    expect(changedSelection(onChange)).toEqual([null, 'clear']);
  });

  it('should let a typed search keep its clear control', () => {
    renderField(
      buildClassroomPicker({
        value: classrooms[0],
        onChange: vi.fn<ClassroomChangeHandler>(),
        disableClearable: false,
      }),
    );
    // MUI keeps its clear control hidden until the field is used, so the field is focused first
    fireEvent.focus(screen.getByRole('combobox'));

    expect(screen.getByRole('button', { name: CLEAR_BUTTON_NAME })).toBeInTheDocument();
  });
});

describe('AppFilterFormControl', () => {
  it('should keep the label as the accessible name and the helper text attached', () => {
    renderField(
      <AppFilterFormControl id='visit-status-form-control' fullWidth>
        <InputLabel id='visit-status-label' shrink htmlFor='visit-status-input'>
          สถานะบันทึก
        </InputLabel>
        <TextField id='visit-status-input' error helperText='กรุณาเลือกสถานะ' />
      </AppFilterFormControl>,
    );

    expect(screen.getByRole('textbox', { name: 'สถานะบันทึก' })).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('กรุณาเลือกสถานะ')).toHaveAttribute('id', 'visit-status-input-helper-text');
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('กรุณาเลือกสถานะ');
  });
});
