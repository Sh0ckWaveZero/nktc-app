import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { ListAddButton } from '@/@core/components/toolbar';
import { buildAbilityFor } from '@/configs/acl';
import { DEFAULT_PERMISSIONS, type Permission } from '@/configs/permissions';
import type { PermissionRule } from '@/hooks/useMay';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import Can from '@/layouts/components/acl/Can';

const renderWith = (granted: Permission[], children: ReactNode) => {
  const none = Object.fromEntries(Object.keys(DEFAULT_PERMISSIONS.Teacher).map((key) => [key, false]));
  const permissions = { ...none, ...Object.fromEntries(granted.map((key) => [key, true])) };

  return render(
    <AbilityContext value={buildAbilityFor('Teacher', 'all', permissions as typeof DEFAULT_PERMISSIONS.Teacher)}>
      {children}
    </AbilityContext>,
  );
};

describe('permission props', () => {
  it.each<[string, PermissionRule, boolean]>([
    ['one permission the role has', 'students.update', true],
    ['one permission the role lacks', 'students.delete', false],
    ['a list with one missing', ['students.update', 'students.delete'], false],
    ['a list with all of them', ['students.update', 'students.read'], true],
    ['anyOf with one present', { anyOf: ['students.update', 'students.delete'] }, true],
    ['anyOf with none present', { anyOf: ['students.delete'] }, false],
  ])('Can follows %s', (_, permission, shown) => {
    renderWith(
      ['students.read', 'students.update'],
      <Can permission={permission} fallback='ไม่มีสิทธิ์'>
        มีสิทธิ์
      </Can>,
    );

    expect(screen.getByText(shown ? 'มีสิทธิ์' : 'ไม่มีสิทธิ์')).toBeInTheDocument();
  });

  it('hides a shared button without the permission and keeps one that asks for none', () => {
    renderWith(
      [],
      <>
        <ListAddButton id='add-a' permission='students.create'>
          เพิ่มนักเรียน
        </ListAddButton>
        <ListAddButton id='add-b'>เพิ่มอื่น</ListAddButton>
      </>,
    );

    expect(screen.queryByRole('button', { name: 'เพิ่มนักเรียน' })).toBeNull();
    expect(screen.getByRole('button', { name: 'เพิ่มอื่น' })).toBeInTheDocument();
  });
});
