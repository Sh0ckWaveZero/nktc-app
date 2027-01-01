import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { appTheme } from '@/@core/theme/__tests__/fixtures';
import TableHeader from '../TableHeader';

describe('StudentTableHeader', () => {
  it('searches by student id when the text starts with a digit and by name otherwise', () => {
    const onHandleStudentId = vi.fn();
    const onSearchChange = vi.fn();
    const props = {
      classrooms: [],
      defaultClassroom: null,
      loading: false,
      hasStudents: true,
      studentStatus: '',
      onHandleChange: vi.fn(),
      onStatusChange: vi.fn(),
      onHandleStudentId,
      onSearchChange,
    } as unknown as ComponentProps<typeof TableHeader>;
    render(
      <ThemeProvider theme={appTheme}>
        <TableHeader {...props} />
      </ThemeProvider>,
    );
    const input = screen.getByRole('textbox', { name: 'ค้นหานักเรียน' });

    fireEvent.change(input, { target: { value: '6630' } });
    expect(onHandleStudentId).toHaveBeenLastCalledWith('6630');
    expect(onSearchChange).toHaveBeenLastCalledWith(null, '', 'input');

    fireEvent.change(input, { target: { value: 'นายสมชาย' } });
    expect(onHandleStudentId).toHaveBeenLastCalledWith('');
    expect(onSearchChange).toHaveBeenLastCalledWith(null, 'นายสมชาย', 'input');
    expect(input).toHaveValue('นายสมชาย');
  });
});
