# รายการตรวจสอบ PDPA และความปลอดภัยก่อนขึ้น Production

ใช้เอกสารนี้ตรวจสอบความพร้อมก่อน Deploy ระบบ `nktc-app` ขึ้น Production และการทบทวนประจำรอบ (แนะนำทุกภาคเรียนหรือทุก 6 เดือน)

---

## 1. Environment Variables & Secrets (ต้องตั้งค่าครบ)

- [ ] `JWT_SECRET` (สุ่มใหม่ ความยาว >= 32 ตัวอักษร)
- [ ] `JWT_REFRESH_SECRET` (สุ่มใหม่ ความยาว >= 64 ตัวอักษร)
- [ ] `BETTER_AUTH_SECRET` (แยกจาก `JWT_SECRET`)
- [ ] `DATA_ENCRYPTION_KEY` (32-byte base64 หรือ 64-char hex สำหรับ `field-crypto.ts`)
- [ ] `MINIO_ACCESS_KEY` และ `MINIO_SECRET_KEY` (ห้ามใช้ค่า default `minioadmin`)
- [ ] `TRUST_CF_HEADERS=true` (เฉพาะเมื่ออยู่หลัง Cloudflare Tunnel/Proxy เท่านั้น)
- [ ] `CORS_ALLOWED_DOMAINS` (ระบุโดเมนจริงเท่านั้น เช่น `nktc-stu.com`)
- [ ] `ALLOW_REGISTRATION=false` (ปิดการสมัครสมาชิกอิสระใน production)
- [ ] ยืนยันการหมุนเวียน credentials ที่เคยอยู่ใน git history ตาม [SECURITY_REMEDIATION.md](file:///C:/Works/nktc-app/docs/SECURITY_REMEDIATION.md)

## 2. Database Migrations & Audit Log Integrity

- [ ] สำรองฐานข้อมูลก่อนรัน migration
- [ ] รัน migration PDPA: [20261230110000_add_pdpa_compliance/migration.sql](file:///C:/Works/nktc-app/backend-elysia/prisma/migrations/20261230110000_add_pdpa_compliance/migration.sql)
- [ ] รัน migration Index ของ `audit_log`: [20261230113000_audit_log_indexes/migration.sql](file:///C:/Works/nktc-app/backend-elysia/prisma/migrations/20261230113000_audit_log_indexes/migration.sql)
- [ ] รัน script ติดตั้ง DPO columns และ Append-Only Trigger: [setup-audit-log-trigger.sql](file:///C:/Works/nktc-app/scripts/db/setup-audit-log-trigger.sql) (ดูคู่มือ [AUDIT_LOG_TRIGGER.md](file:///C:/Works/nktc-app/docs/AUDIT_LOG_TRIGGER.md))
- [ ] ทดสอบด้วย `BEGIN; DELETE FROM "audit_log" ...; ROLLBACK;` ว่า Trigger บล็อกได้จริง
- [ ] กรอกข้อมูล DPO (`dpo_name`, `dpo_email`, `dpo_phone`) ในตาราง `system_setting`

## 3. Infrastructure & Encryption

- [ ] บังคับ HTTPS/TLS ตลอดเส้นทาง (Cloudflare/Reverse Proxy -> Frontend -> Backend -> DB/Storage)
- [ ] เปิด Encryption-at-Rest บน PostgreSQL, Object Storage (S3/Silo), และพื้นที่เก็บ Backup
- [ ] ตรวจสอบ Security Headers จาก response จริง (HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, CSP)
- [ ] ตั้งรอบทดสอบกู้คืนข้อมูลจาก Backup อย่างน้อยเทอมละ 1 ครั้ง

## 4. Security Scanning & CI

- [ ] เปิดใช้งาน [secret-scan.yml](file:///C:/Works/nktc-app/.github/workflows/secret-scan.yml) (Gitleaks)
- [ ] เปิดใช้งาน [security-scan.yml](file:///C:/Works/nktc-app/.github/workflows/security-scan.yml) (`bun audit`, `Semgrep`, `Trivy`, `OSV-Scanner`)
- [ ] หลังรัน CI ครั้งแรก พิจารณา pin Docker image tags เป็น SHA digest เพื่อ supply-chain integrity ที่สูงขึ้น
- [ ] กำหนด alert แจ้งเตือนเมื่อพบ `LoginFailed` หรือ `401`/`403` ผิดปกติซ้ำๆ

## 5. PDPA Governance & Organization (ฝั่งสถานศึกษา/DPO)

- [ ] แต่งตั้ง **DPO** อย่างเป็นทางการ (แยกจากผู้ดูแลระบบ IT ที่แก้ไขฐานข้อมูลหลักโดยตรง)
- [ ] จัดทำ **RoPA (ม.39)** บันทึกรายการกิจกรรมการประมวลผลข้อมูลทั้งหมด
- [ ] ตรวจสอบข้อความในหน้า `/privacy` ให้ตรงกับชื่อสถานศึกษา อีเมล DPO และระยะเวลาเก็บรักษาจริง
- [ ] จัดทำแบบฟอร์ม/ขั้นตอนยืนยัน **ความยินยอมผู้ปกครอง (ม.20)** สำหรับผู้เยาว์ (โดยเฉพาะ SDQ และรูปเยี่ยมบ้าน)
- [ ] กำหนด SLA ตอบคำขอใช้สิทธิ **DSAR ภายใน 30 วัน**
- [ ] จัดทำ **Incident Response Plan** รองรับการแจ้งเหตุละเมิดข้อมูลต่อ สคส. ภายใน **72 ชั่วโมง** (ม.37(4))
- [ ] จัดทำสัญญา **DPA** กับผู้ให้บริการ Cloud/Hosting/Tunnel/CDN ภายนอก
- [ ] ตั้งรอบรัน [audit-log-retention.ts](file:///C:/Works/nktc-app/backend-elysia/src/scripts/audit-log-retention.ts) แบบ dry-run และ archive ก่อน purge ข้อมูลเก่าเกิน 2 ปี (ห้ามต่ำกว่า 90 วัน)

## 6. การทดสอบก่อน Release

```bash
# Backend
cd backend-elysia
bun test src/__tests__
bunx tsc --noEmit

# Frontend
cd ../frontend
bun run test -- --run
npx -y react-doctor@latest . --verbose --scope changed --no-parallel -y
```
