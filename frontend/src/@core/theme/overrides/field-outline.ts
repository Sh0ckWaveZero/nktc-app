import type { Theme } from '@mui/material/styles';

type FieldClass = 'MuiOutlinedInput' | 'MuiPickersOutlinedInput';

/**
 * เส้นขอบของช่องกรอกทุกชนิด ใช้สีเดียวกับเส้นขอบของปุ่มรองและการ์ด
 * ช่องวันที่ของ MUI X ใช้คลาสคนละชุดกับช่องข้อความ จึงต้องรับชื่อคลาสเข้ามา
 */
export const fieldOutline = (theme: Theme, fieldClass: FieldClass) => {
  const outline = `.${fieldClass}-notchedOutline`;
  return {
    [`& ${outline}`]: { borderColor: theme.palette.divider },
    [`&:hover:not(.Mui-focused, .Mui-disabled, .Mui-error) ${outline}`]: { borderColor: theme.palette.text.disabled },
    [`&:hover.Mui-error ${outline}`]: { borderColor: theme.palette.error.main },
    [`&.Mui-disabled ${outline}`]: { borderColor: theme.palette.divider },
  };
};
