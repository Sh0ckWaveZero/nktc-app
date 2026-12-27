'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';

import Icon from '@/@core/components/icon';

import type { SettingsEntity } from '../settings.utils';

interface SettingsRowActionsProps {
  entity: SettingsEntity;
  id: string;
  /** Other records still use this one, so it cannot be deleted. */
  isLinked: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const SettingsRowActions = ({ entity, id, isLinked, onEdit, onDelete }: SettingsRowActionsProps) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    <Tooltip title={`แก้ไข${entity.label}`}>
      <Button
        id={`edit-${entity.key}-${id}`}
        aria-label={`แก้ไข${entity.fullLabel}`}
        size='small'
        variant='text'
        color='primary'
        sx={{ minWidth: 0, p: 1 }}
        onClick={onEdit}
      >
        <Icon icon='tabler:pencil' fontSize='1.1rem' />
      </Button>
    </Tooltip>

    <Tooltip title={isLinked ? 'ลบไม่ได้ เพราะยังมีข้อมูลใช้งานอยู่' : `ลบ${entity.label}`}>
      <span>
        <Button
          id={`delete-${entity.key}-${id}`}
          aria-label={`ลบ${entity.fullLabel}`}
          size='small'
          variant='text'
          color='inherit'
          sx={{
            minWidth: 0,
            p: 1,
            color: 'text.secondary',
            opacity: 1,
            '&:hover': isLinked
              ? { backgroundColor: 'transparent', color: 'text.secondary' }
              : { color: 'error.main', backgroundColor: (theme) => alpha(theme.palette.error.main, 0.08) },
          }}
          aria-disabled={isLinked}
          onClick={() => {
            if (isLinked) return;
            onDelete();
          }}
        >
          <Icon icon='tabler:trash' fontSize='1.1rem' />
        </Button>
      </span>
    </Tooltip>
  </Box>
);

export default SettingsRowActions;
