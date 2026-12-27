import { useState } from 'react';
import { toast } from 'react-toastify';

import { getErrorMessage, type SettingsEntity } from '../settings.utils';

interface SettingsMutation<TVariables> {
  isPending: boolean;
  mutate: (variables: TVariables, options: { onSuccess: () => void; onError: (error: unknown) => void }) => void;
}

interface UseSettingsEditorOptions<TPayload> {
  entity: SettingsEntity;
  createMutation: SettingsMutation<TPayload>;
  updateMutation: SettingsMutation<{ id: string; params: TPayload }>;
  deleteMutation: SettingsMutation<string>;
}

/** Create, edit and delete state for one settings list. */
export const useSettingsEditor = <TItem extends { id: string; name: string }, TPayload extends { name: string }>({
  entity,
  createMutation,
  updateMutation,
  deleteMutation,
}: UseSettingsEditorOptions<TPayload>) => {
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [openForm, setOpenForm] = useState(false);
  const [editingItem, setEditingItem] = useState<TItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<TItem | null>(null);

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleOpenCreate = () => {
    setFormMode('create');
    setEditingItem(null);
    setOpenForm(true);
  };

  const handleOpenEdit = (item: TItem) => {
    setFormMode('edit');
    setEditingItem(item);
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    if (isSubmitting) return;

    setOpenForm(false);
    setEditingItem(null);
  };

  const handleSubmitForm = (payload: TPayload) => {
    if (formMode === 'create') {
      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success(`เพิ่ม${entity.label} ${payload.name} เรียบร้อยแล้ว`);
          setOpenForm(false);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, `ไม่สามารถเพิ่ม${entity.fullLabel}ได้`));
        },
      });

      return;
    }

    if (!editingItem?.id) return;

    updateMutation.mutate(
      { id: editingItem.id, params: payload },
      {
        onSuccess: () => {
          toast.success(`อัปเดต${entity.label} ${payload.name} เรียบร้อยแล้ว`);
          setOpenForm(false);
          setEditingItem(null);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, `ไม่สามารถอัปเดต${entity.fullLabel}ได้`));
        },
      },
    );
  };

  const handleDelete = () => {
    if (!deletingItem?.id) return;

    deleteMutation.mutate(deletingItem.id, {
      onSuccess: () => {
        toast.success(`ลบ${entity.label} ${deletingItem.name} เรียบร้อยแล้ว`);
        setDeletingItem(null);
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, `ไม่สามารถลบ${entity.fullLabel}ได้`));
      },
    });
  };

  return {
    formMode,
    openForm,
    editingItem,
    deletingItem,
    isSubmitting,
    isDeleting: deleteMutation.isPending,
    setDeletingItem,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseForm,
    handleSubmitForm,
    handleDelete,
  };
};
