import { z } from 'zod';
import type { Control, FieldErrors } from 'react-hook-form';

const ID_CARD_REGEX = /^\d{13}$/;
export const MASKED_ID_CARD_REGEX = /^x-xxxx-xxxxx-x-\d{2}$/i;

export const studentEditSchema = z.object({
  studentId: z.string().min(1, 'กรุณากรอกรหัสนักศึกษา').min(10, 'รหัสนักเรียนต้องมีอย่างน้อย 10 ตัวอักษร'),
  title: z.string().min(1, 'กรุณาเลือกคำนำหน้า'),
  firstName: z.string().min(3, 'ชื่อต้องมีอย่างน้อย 3 ตัวอักษร'),
  lastName: z.string().min(3, 'นามสกุลต้องมีอย่างน้อย 3 ตัวอักษร'),
  classroom: z
    .object({
      id: z.string(),
      name: z.string(),
      department: z.object({ id: z.string(), name: z.string() }).optional(),
      level: z.object({ id: z.string(), levelName: z.string() }).optional(),
    })
    .nullable(),
  idCard: z
    .string()
    .optional()
    .refine(
      (val) => !val || ID_CARD_REGEX.test(val) || MASKED_ID_CARD_REGEX.test(val),
      'เลขประจำตัวประชาชนต้องเป็นตัวเลข 13 หลัก',
    ),
  birthDate: z.date().nullable(),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || /^\d{10}$/.test(val), 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก'),
  addressLine1: z.string().optional(),
  status: z.string().min(1, 'กรุณาเลือกสถานะ'),
});

export type StudentEditFormData = z.infer<typeof studentEditSchema>;

export interface StudentEditFieldsProps {
  control: Control<StudentEditFormData>;
  errors: FieldErrors<StudentEditFormData>;
}
