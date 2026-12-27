import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import ClassroomFormDialog from '../classroom/ClassroomFormDialog';
import DepartmentFormDialog from '../department/DepartmentFormDialog';
import ProgramFormDialog from '../program/ProgramFormDialog';

vi.mock('zod', async (importOriginal) => {
  const zod = await importOriginal<typeof import('zod')>();

  return { ...zod, z: zod.z ?? zod };
});

const sharedProps = {
  open: true,
  mode: 'create' as const,
  initialData: null,
  isSubmitting: false,
  onClose: vi.fn(),
  onSubmit: vi.fn(),
};

describe('responsive settings forms', () => {
  it('keeps the department form keyboard-submittable and exposes all fields', () => {
    render(<DepartmentFormDialog {...sharedProps} />);

    expect(screen.getByRole('form')).toHaveAttribute('id', 'department-form');
    expect(screen.getByLabelText('รหัสแผนก')).toBeInTheDocument();
    expect(screen.getByLabelText('ชื่อแผนก')).toBeInTheDocument();
    expect(screen.getByLabelText('คำอธิบาย')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เพิ่มแผนกวิชา' })).toHaveAttribute('form', 'department-form');
  });

  it('keeps the program form keyboard-submittable and exposes all fields', () => {
    render(<ProgramFormDialog {...sharedProps} departments={[]} levels={[]} />);

    expect(screen.getByRole('form')).toHaveAttribute('id', 'program-form');
    expect(screen.getByLabelText('รหัสสาขา')).toBeInTheDocument();
    expect(screen.getByLabelText('ชื่อสาขา')).toBeInTheDocument();
    expect(screen.getByLabelText('คำอธิบาย')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เพิ่มสาขาวิชา' })).toHaveAttribute('form', 'program-form');
  });

  it('keeps the classroom form keyboard-submittable and exposes all fields', () => {
    render(<ClassroomFormDialog {...sharedProps} departments={[]} programs={[]} levels={[]} />);

    expect(screen.getByRole('form')).toHaveAttribute('id', 'classroom-form');
    expect(screen.getByLabelText('รหัสห้องเรียน')).toBeInTheDocument();
    expect(screen.getByLabelText('ชื่อห้องเรียน')).toBeInTheDocument();
    expect(screen.getByLabelText('คำอธิบาย')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เพิ่มห้องเรียน' })).toHaveAttribute('form', 'classroom-form');
  });
});
