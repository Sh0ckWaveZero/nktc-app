import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildAbilityFor } from '@/configs/acl';
import { DEFAULT_PERMISSIONS, type PermissionRole, type Permissions } from '@/configs/permissions';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import TimelineBadness from '../TimelineBadness';
import TimelineGoodness from '../TimelineGoodness';

vi.mock('@/hooks/useImageQuery', () => ({ default: vi.fn(() => ({ isLoading: false, image: null, error: null })) }));

const own = { id: 'own', image: null, createdBy: 'me' };
const others = { id: 'others', image: null, createdBy: 'someone-else' };

const deleteButtons = (role: PermissionRole, changes: Partial<Permissions> = {}) => {
  const permissions = { ...DEFAULT_PERMISSIONS[role], ...changes };
  const props = { user: { id: 'me', role }, onDeleted: vi.fn() };
  render(
    <AbilityContext value={buildAbilityFor(role, 'all', permissions)}>
      <TimelineGoodness info={[own, others]} {...props} />
      <TimelineBadness info={[own, others]} {...props} />
    </AbilityContext>,
  );
  return screen.queryAllByRole('button', { name: /^ลบ/ }).map(({ id }) => id.split('-').pop());
};

describe('deleting a behavior record', () => {
  it('lets an admin delete every record', () => {
    expect(deleteButtons('Admin')).toEqual(['own', 'others', 'own', 'others']);
  });

  it('lets a teacher delete only what they recorded', () => {
    expect(deleteButtons('Teacher')).toEqual(['own', 'own']);
  });

  it('follows the switch for records of everyone', () => {
    expect(deleteButtons('Teacher', { 'goodness.all': true })).toEqual(['own', 'others', 'own']);
  });

  it('hides it from teachers when switched off, and always from students', () => {
    expect(deleteButtons('Teacher', { 'goodness.delete': false, 'badness.delete': false })).toEqual([]);
    expect(deleteButtons('Student')).toEqual([]);
  });
});
