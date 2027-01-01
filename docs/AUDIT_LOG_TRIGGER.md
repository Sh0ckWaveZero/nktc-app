# คู่มือการติดตั้ง PostgreSQL Trigger ป้องกันการแก้ไข/ลบ `audit_log`

เอกสารนี้อธิบายวิธีติดตั้ง ตรวจสอบ ใช้งานร่วมกับงานล้างข้อมูลตาม Retention Policy และถอดถอน Trigger `trg_audit_log_append_only` ด้วยตนเอง

---

## 1. ไฟล์ Script และ Migration

- Standalone script สำหรับรันเอง: [setup-audit-log-trigger.sql](file:///C:/Works/nktc-app/scripts/db/setup-audit-log-trigger.sql)
- Migration หลักของ Prisma: [migration.sql](file:///C:/Works/nktc-app/backend-elysia/prisma/migrations/20261230120000_dpo_and_audit_immutable/migration.sql)
- Script ล้าง log เก่าตาม Retention Policy: [audit-log-retention.ts](file:///C:/Works/nktc-app/backend-elysia/src/scripts/audit-log-retention.ts)

## 2. การทำงานของ Trigger

Trigger ชื่อ `trg_audit_log_append_only` ทำงานแบบ `BEFORE UPDATE OR DELETE` บนตาราง `audit_log`:

- **`INSERT`**: ทำงานได้ตามปกติ
- **`UPDATE`**: ถูกบล็อกทั้งหมด ยกเว้นรันภายใน transaction ที่ตั้ง `SET LOCAL app.allow_audit_redact = 'true';` (ใช้เฉพาะตอน DSAR Anonymize เพื่อ redact ชื่อ/รหัสใน `detail`)
- **`DELETE`**: ถูกบล็อกทั้งหมด ยกเว้นรันภายใน transaction ที่ตั้ง `SET LOCAL app.allow_audit_purge = 'true';` (ใช้เฉพาะตอนรันสคริปต์ Retention Purge)

> `SET LOCAL` มีผลเฉพาะภายใน transaction ปัจจุบันเท่านั้น เมื่อ commit หรือ rollback จะกลับเป็นค่าว่างทันที

## 3. วิธีรันติดตั้งด้วยตนเอง

เลือกวิธีใดวิธีหนึ่ง (script เป็น idempotent รันซ้ำได้ปลอดภัย):

### วิธี A: ใช้ `psql`
```bash
psql "$DATABASE_URL" -f scripts/db/setup-audit-log-trigger.sql
```

### วิธี B: ใช้ Prisma CLI (ไม่ต้องลง `psql`)
```bash
cd backend-elysia
bunx prisma db execute --file ../scripts/db/setup-audit-log-trigger.sql
```

### วิธี C: ใช้ DBeaver / pgAdmin
เปิดไฟล์ `scripts/db/setup-audit-log-trigger.sql` แล้วกด Execute ทั้งไฟล์

## 4. วิธีตรวจสอบว่า Trigger ทำงานจริง

### 4.1 ตรวจว่ามี Trigger อยู่ในตาราง
```sql
SELECT tgname, tgrelid::regclass, tgenabled
FROM pg_trigger
WHERE tgname = 'trg_audit_log_append_only';
```
ค่า `tgenabled` ควรเป็น `O` (Enabled)

### 4.2 ทดสอบบล็อก `UPDATE` / `DELETE` (ปลอดภัย ใช้ `ROLLBACK`)
```sql
BEGIN;
-- ต้องขึ้น ERROR: audit_log is append-only; DELETE is prohibited...
DELETE FROM "audit_log" WHERE id = (SELECT id FROM "audit_log" LIMIT 1);
ROLLBACK;
```

```sql
BEGIN;
-- ต้องขึ้น ERROR: audit_log is append-only; UPDATE is prohibited
UPDATE "audit_log" SET "detail" = 'test' WHERE id = (SELECT id FROM "audit_log" LIMIT 1);
ROLLBACK;
```

## 5. การลบ AuditLog เก่าตาม Retention Policy

กฎหมายกำหนดเก็บไม่น้อยกว่า **90 วัน** และนโยบายระบบกำหนด **730 วัน (2 ปี)**:

```bash
cd backend-elysia

# 1. ทดสอบดูจำนวนก่อน (ไม่ลบจริง)
bun run src/scripts/audit-log-retention.ts --days 730

# 2. สำรองเป็นไฟล์ JSON และลบจริง
bun run src/scripts/audit-log-retention.ts --days 730 --export ./audit-archive.json --confirm
```

## 6. วิธีถอดถอน (Rollback) หากจำเป็น

```sql
DROP TRIGGER IF EXISTS trg_audit_log_append_only ON "audit_log";
DROP FUNCTION IF EXISTS prevent_audit_log_mutation();
```

## 7. คำแนะนำเพิ่มเติมสำหรับ Production

- สร้าง DB role แยกสำหรับแอปพลิเคชัน โดยให้สิทธิ์เฉพาะ `SELECT`, `INSERT` บนตาราง `audit_log` หากต้องการป้องกันในระดับสิทธิ์บัญชี DB อีกชั้น
- ควรสำรองข้อมูล `audit_log` ไปยังพื้นที่จัดเก็บแบบ Read-only / WORM ตามรอบ
- หลีกเลี่ยงการเปิดใช้ `app.allow_audit_purge` หรือ `app.allow_audit_redact` จากโค้ดที่รับ input โดยตรงจากผู้ใช้
