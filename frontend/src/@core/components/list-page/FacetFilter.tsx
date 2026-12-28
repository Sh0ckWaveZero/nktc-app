'use client';

import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Popover from '@mui/material/Popover';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useRef, useState, type ReactNode } from 'react';
import type { PaperProps } from '@mui/material/Paper';
import type { PopperProps } from '@mui/material/Popper';
import { Check, PlusCircle } from '@/@core/components/icon/lucide';
import { CONTROL_DENSITY, FONT_WEIGHTS, TYPE_SCALE } from '@/@core/theme/tokens';

export interface FacetOption {
  value: string;
  label: string;
  /** หัวข้อที่ใช้จัดกลุ่มในรายการที่ค้นหาได้ ตัวเลือกกลุ่มเดียวกันต้องเรียงติดกัน */
  group?: string;
}

interface FacetFilterProps {
  id: string;
  label: string;
  options: FacetOption[];
  /** ค่าที่เลือกอยู่ รายการว่างคือไม่ได้กรอง */
  value: string[];
  onChange: (value: string[]) => void;
  /** เลือกได้ค่าเดียว สำหรับเงื่อนไขที่ข้อมูลรับได้ทีละค่า */
  single?: boolean;
  /** ต้องมีค่าเสมอ เลือกได้ค่าเดียวและล้างไม่ได้ สำหรับตัวเลือกที่กำหนดว่าหน้าจะโหลดอะไร */
  required?: boolean;
  loading?: boolean;
}

// รายการยาวกว่านี้ไล่หาด้วยตาลำบาก จึงมีช่องค้นหา
const SEARCHABLE_FROM = 9;

/** แทน Popper ของ Autocomplete ให้รายการอยู่ในกล่องเดียวกับช่องค้นหา */
const InlineList = ({ children }: PopperProps) => <div>{children as ReactNode}</div>;

const InlinePaper = ({ children }: PaperProps) => <div>{children}</div>;

const optionSx = {
  minHeight: { xs: 44, sm: 36 },
  fontSize: TYPE_SCALE.body.size,
  borderRadius: 'var(--shape-control, 6px)',
} as const;

// เลือกเกินนี้ปุ่มจะยาวจนดันตัวกรองอื่นตกบรรทัด จึงบอกเป็นจำนวนแทน
const MAX_VISIBLE_VALUES = 2;

const ValueTag = ({ children }: { children: ReactNode }) => (
  <Typography
    component='span'
    noWrap
    sx={{
      maxWidth: 160,
      px: 1.5,
      py: 0.5,
      borderRadius: 'var(--shape-control, 6px)',
      bgcolor: 'action.selected',
      fontSize: TYPE_SCALE.caption.size,
      color: 'text.primary',
    }}
  >
    {children}
  </Typography>
);

/** ปุ่มกรองหนึ่งเงื่อนไข เลือกได้หลายค่า และแสดงค่าที่เลือกเป็นป้ายในปุ่ม */
const FacetFilter = ({
  id,
  label,
  options,
  value,
  onChange,
  single = false,
  required = false,
  loading = false,
}: FacetFilterProps) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const isActive = value.length > 0;
  const isSingle = single || required;
  const canClear = isActive && !required;
  const isSearchable = options.length >= SEARCHABLE_FROM;
  const isSelected = (option: FacetOption) => value.includes(option.value);
  const getLabel = (selected: string) => options.find((option) => option.value === selected)?.label ?? selected;

  const close = () => {
    setOpen(false);
    setSearchText('');
  };

  const toggle = (option: FacetOption) => {
    if (isSingle) {
      if (!isSelected(option)) onChange([option.value]);
      else if (canClear) onChange([]);
      close();
      return;
    }
    onChange(isSelected(option) ? value.filter((item) => item !== option.value) : [...value, option.value]);
  };

  const clear = () => {
    onChange([]);
    close();
  };

  return (
    <>
      <ButtonBase
        id={id}
        ref={triggerRef}
        aria-haspopup={isSearchable ? 'dialog' : 'menu'}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        sx={{
          gap: 1.5,
          px: 2.5,
          maxWidth: '100%',
          minHeight: { xs: CONTROL_DENSITY.button.mobile, sm: CONTROL_DENSITY.button.compact },
          border: '1px dashed',
          borderColor: 'divider',
          borderRadius: 'var(--shape-surface, 8px)',
          bgcolor: open ? 'action.hover' : 'transparent',
          // ButtonBase ไม่ตั้งฟอนต์ให้ จึงได้ฟอนต์ของเบราว์เซอร์แทนฟอนต์ของธีม
          fontFamily: 'inherit',
          fontSize: TYPE_SCALE.label.size,
          fontWeight: FONT_WEIGHTS.medium,
          color: 'text.primary',
          '&:hover': { bgcolor: 'action.hover' },
          '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 1 },
        }}
      >
        <PlusCircle sx={{ fontSize: 16 }} />
        <Box component='span' sx={{ whiteSpace: 'nowrap' }}>
          {label}
        </Box>
        {isActive && (
          <>
            <Divider component='span' orientation='vertical' flexItem sx={{ mx: 0.5 }} />
            {value.length > MAX_VISIBLE_VALUES ? (
              <ValueTag>{`เลือก ${value.length} รายการ`}</ValueTag>
            ) : (
              value.map((item) => <ValueTag key={item}>{getLabel(item)}</ValueTag>)
            )}
          </>
        )}
      </ButtonBase>

      {isSearchable ? (
        <Popover
          open={open}
          anchorEl={() => triggerRef.current}
          onClose={close}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          slotProps={{ paper: { role: 'dialog', 'aria-label': label, sx: { width: 300, mt: 1, p: 1.5 } } }}
        >
          <Autocomplete
            id={`${id}-search`}
            open
            fullWidth
            autoHighlight
            forcePopupIcon={false}
            loading={loading}
            options={options}
            // ค่าที่เลือกแสดงด้วยเครื่องหมายถูก ช่องนี้มีไว้ค้นหาอย่างเดียว การลบคำค้นจึงต้องไม่ล้างตัวกรอง
            value={null}
            inputValue={searchText}
            onInputChange={(_event, text, reason) => {
              if (reason === 'input' || reason === 'clear') setSearchText(text);
            }}
            onChange={(_event, option) => {
              if (option) toggle(option);
            }}
            onClose={(_event, reason) => {
              if (reason === 'escape') close();
            }}
            getOptionLabel={(option) => option.label}
            getOptionKey={(option) => option.value}
            groupBy={options.some((option) => option.group) ? (option) => option.group ?? '' : undefined}
            noOptionsText='ไม่พบตัวเลือก'
            loadingText='กำลังโหลด…'
            slots={{ popper: InlineList, paper: InlinePaper }}
            slotProps={{ listbox: { sx: { maxHeight: 300, mt: 1, py: 0 } } }}
            renderOption={({ key, ...props }, option) => (
              <Box
                component='li'
                key={key}
                {...props}
                aria-selected={isSelected(option)}
                sx={{ ...optionSx, gap: 2, justifyContent: 'space-between' }}
              >
                {option.label}
                {isSelected(option) && <Check sx={{ fontSize: 16 }} />}
              </Box>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                autoFocus
                size='small'
                slotProps={{
                  ...params.slotProps,
                  htmlInput: { ...params.slotProps.htmlInput, 'aria-label': `ค้นหา${label}` },
                }}
                placeholder={`ค้นหา${label}`}
              />
            )}
          />
          {canClear && (
            <>
              <Divider sx={{ my: 1 }} />
              <Button
                id={`${id}-clear`}
                fullWidth
                color='inherit'
                onClick={clear}
                sx={{ ...optionSx, justifyContent: 'flex-start', px: 4, fontWeight: FONT_WEIGHTS.regular }}
              >
                ล้างตัวกรอง
              </Button>
            </>
          )}
        </Popover>
      ) : (
        <Menu
          id={`${id}-menu`}
          open={open}
          anchorEl={() => triggerRef.current}
          onClose={close}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          slotProps={{ paper: { sx: { minWidth: 200, mt: 1 } }, list: { 'aria-labelledby': id, sx: { p: 1 } } }}
        >
          {options.length === 0 && (
            <MenuItem disabled sx={optionSx}>
              {loading ? 'กำลังโหลด…' : 'ไม่พบตัวเลือก'}
            </MenuItem>
          )}
          {options.map((option) => (
            <MenuItem
              key={option.value}
              id={`${id}-${option.value}`}
              role={isSingle ? 'menuitemradio' : 'menuitemcheckbox'}
              aria-checked={isSelected(option)}
              onClick={() => toggle(option)}
              sx={{ ...optionSx, gap: 4, justifyContent: 'space-between' }}
            >
              {option.label}
              {isSelected(option) && <Check sx={{ fontSize: 16 }} />}
            </MenuItem>
          ))}
          {canClear && <Divider component='li' role='presentation' sx={{ my: 1 }} />}
          {canClear && (
            <MenuItem id={`${id}-clear`} onClick={clear} sx={optionSx}>
              ล้างตัวกรอง
            </MenuItem>
          )}
        </Menu>
      )}
    </>
  );
};

export default FacetFilter;
