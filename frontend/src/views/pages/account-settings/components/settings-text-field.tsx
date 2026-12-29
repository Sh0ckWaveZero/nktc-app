import type { ComponentProps } from 'react';

import { AppTextField } from '@/@core/components/form';

import SettingsField from './settings-field';

type SettingsTextFieldProps = Omit<ComponentProps<typeof AppTextField>, 'label' | 'id'> & {
  id: string;
  label: string;
};

/** ใช้ label ภายนอกสำหรับช่องกรอกและ select ในหน้าตั้งค่า */
const SettingsTextField = ({ id, label, required, error, select, ...props }: SettingsTextFieldProps) => (
  <SettingsField id={id} label={label} required={required} error={error}>
    <AppTextField
      {...props}
      id={id}
      required={required}
      error={error}
      select={select}
      size='small'
      slotProps={select ? { select: { labelId: id + '-label' } } : props.slotProps}
    />
  </SettingsField>
);
export default SettingsTextField;
