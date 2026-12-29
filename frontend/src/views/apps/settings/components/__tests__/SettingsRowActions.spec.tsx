import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildAbilityFor } from '@/configs/acl';
import AbilityContext from '@/layouts/components/acl/AbilityContext';
import type { SettingsEntity } from '../../settings.utils';
import SettingsRowActions from '../SettingsRowActions';

const department: SettingsEntity = { key: 'department', label: 'แผนก', fullLabel: 'แผนกวิชา' };

const renderActions = (isLinked = false) => {
  const handlers = { onEdit: vi.fn(), onDelete: vi.fn() };
  render(
    <AbilityContext value={buildAbilityFor('Admin', 'all')}>
      <SettingsRowActions entity={department} id='d1' name='ช่างยนต์' isLinked={isLinked} {...handlers} />
    </AbilityContext>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'ตัวเลือกของแผนกวิชา ช่างยนต์' }));

  return handlers;
};

describe('SettingsRowActions', () => {
  it('edits the row', () => {
    const { onEdit, onDelete } = renderActions();
    const edit = screen.getByRole('menuitem', { name: 'แก้ไข' });

    expect(edit).toHaveAttribute('id', 'edit-department-d1');
    fireEvent.click(edit);

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('deletes the row when nothing else uses the record', () => {
    const { onEdit, onDelete } = renderActions();
    const remove = screen.getByRole('menuitem', { name: 'ลบ' });

    expect(remove).toHaveAttribute('id', 'delete-department-d1');
    fireEvent.click(remove);

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onEdit).not.toHaveBeenCalled();
  });

  it('keeps ลบ disabled with its reason while other records use this one', () => {
    const { onDelete } = renderActions(true);
    const remove = screen.getByRole('menuitem', { name: /ลบไม่ได้ เพราะยังมีข้อมูลใช้งานอยู่/ });

    expect(remove).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(remove);

    expect(onDelete).not.toHaveBeenCalled();
  });
});
