import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { classroomOption, departmentOption, renderDepartmentGroup } from './department-options';

const department = { id: 'd1', name: 'การบัญชี', icon: '/accounting.png' };

it('preserves option values and uses uploaded icons for both department and room filters', () => {
  const room = { name: 'ปวช.1/1', department };
  const choice = classroomOption(room, room.name);
  const option = departmentOption(department);
  expect(choice.value).toBe(room.name);
  expect(option.value).toBe(department.id);
  render(
    <>
      {choice.icon}
      {option.icon}
    </>,
  );
  expect(screen.getAllByAltText('').map((image) => image.getAttribute('src'))).toEqual([
    department.icon,
    department.icon,
  ]);
});

it('keeps the department image on a filtered group and preserves its children', () => {
  const group = renderDepartmentGroup([{ department }]);
  render(<ul>{group({ key: 0, group: department.name, children: <li>ปวช.1/1</li> })}</ul>);
  expect(screen.getByText(department.name)).toContainElement(screen.getByAltText(''));
  expect(screen.getByText('ปวช.1/1')).toBeInTheDocument();
});
