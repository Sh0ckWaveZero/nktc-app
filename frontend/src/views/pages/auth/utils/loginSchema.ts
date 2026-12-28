import { z } from 'zod';

export const VALIDATION_SCHEMA = z.object({
  username: z.string().min(1, 'กรุณากรอกชื่อผู้ใช้งาน'),
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน'),
});

export type LoginFormData = z.infer<typeof VALIDATION_SCHEMA>;
