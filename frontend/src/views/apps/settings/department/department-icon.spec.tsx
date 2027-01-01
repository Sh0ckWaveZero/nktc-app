import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import DepartmentIcon from '@/components/department-icon';

it('uses distinct icons for known departments and restores automatic selection', () => {
  const names = [
    'ช่างยนต์',
    'กลโรงงาน',
    'เชื่อมโลหะ',
    'ไฟฟ้า',
    'อิเล็กทรอนิกส์',
    'ก่อสร้าง',
    'สารสนเทศ',
    'บัญชี',
    'ตลาด',
    'คอมพิวเตอร์ธุรกิจ',
    'โลจิสติกส์',
    'สถาปัตยกรรม',
    'ภาษาต่างประเทศธุรกิจ',
  ];
  const { container, rerender } = render(<DepartmentIcon name='' />);
  const icons = new Set([container.querySelector('svg')?.innerHTML]);
  for (const name of names) {
    rerender(<DepartmentIcon name={name} />);
    icons.add(container.querySelector('svg')?.innerHTML);
  }
  expect(icons.size).toBe(names.length + 1);
  rerender(<DepartmentIcon name='บัญชี' icon='/icon.png' />);
  expect(screen.getByAltText('').getAttribute('src')).toBe('/icon.png');
  rerender(<DepartmentIcon name='บัญชี' icon={null} />);
  expect(screen.queryByAltText('')).toBeNull();
  expect(container.querySelector('svg')?.innerHTML).toBeTruthy();
});
