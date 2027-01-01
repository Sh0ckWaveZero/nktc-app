# รายงานการรองรับ OWASP Top 10 (2021) - NKTC Student Management System

เอกสารนี้สรุปมาตรการรักษาความมั่นคงปลอดภัยของระบบ `nktc-app` เทียบกับ **OWASP Top 10 (2021)** พร้อมลิงก์หลักฐานจากซอร์สโค้ดและความเชื่อมโยงกับข้อกำหนด **PDPA (พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562)**

อัปเดตล่าสุด: 2026-12-30

---

## ตารางสรุปภาพรวม

| หมวด OWASP | สถานะ | มาตรการหลักในโค้ด | ความเชื่อมโยง PDPA |
|---|---|---|---|
| **A01 Broken Access Control** | ✅ แข็งแรง | Default-deny `ACCESS_POLICY`, `reachesAdmin`, advisor scoping, static file ownership, PII scoping | ม.37(1) ควบคุมสิทธิ์เข้าถึง |
| **A02 Cryptographic Failures** | ⚠️ รอตั้งค่า Production | Password hashing, `HttpOnly`/`SameSite=Strict`/`Secure` cookies, AES-256-GCM helper | ม.37(1) เข้ารหัสข้อมูลอ่อนไหว |
| **A03 Injection** | ✅ ดี | Prisma parameterized queries, TypeBox/Zod validation, path traversal guard | ม.37(1) ป้องกันการรั่วไหลจาก SQLi/Path |
| **A04 Insecure Design** | ✅ ดี | `THREAT-MODEL.md`, rate limiting, `mustChangePassword`, Privacy Notice/Consent/DSAR | ม.19, ม.20, ม.23, ม.30-35 |
| **A05 Security Misconfiguration** | ⚠️ รอตรวจ Production | ปิด Swagger ใน prod, CORS exact/subdomain, ตัด default storage credentials, HSTS/CSP/Permissions-Policy | ม.37(1) ลดพื้นผิวการโจมตี |
| **A06 Vulnerable & Outdated Components** | ✅ ผ่านสแกน + มี CI | ผ่าน `npm audit`, `Trivy`, `OSV-Scanner` และเพิ่ม CI ใน `.github/workflows/security-scan.yml` | ม.37(1) บริหารความเสี่ยงไลบรารี |
| **A07 Identification & Auth Failures** | ✅ แข็งแรง | Better Auth, TOTP MFA (lockout 5 ครั้ง/15 นาที), Passkey, refresh rotation, session revocation | ม.37(1) ยืนยันตัวตนหลายชั้น |
| **A08 Software & Data Integrity Failures** | ⚠️ รอรัน Trigger บน Prod | `audit_log` append-only trigger, SHA256 verify ใน Gitleaks CI, spreadsheet validation | ม.37(1) ความถูกต้องของหลักฐาน |
| **A09 Security Logging & Monitoring** | ✅ ดีขึ้นมาก | `AuditLog` + `ipAddr`/`browser`, read logs, 4 indexes, `PRIVATE_FIELDS`, retention script | ม.37(1), ม.37(4) แจ้งเหตุ 72 ชม. |
| **A10 SSRF** | ✅ ดี | Proxy จำกัดปลายทางไปยัง `backendServerConfig.url(...)` และบล็อก `..`/`?` | ม.37(1) ป้องกันเข้าถึงระบบภายใน |

---

## รายละเอียดแต่ละหมวด

### A01: Broken Access Control
- **Central Default-Deny Policy**: ทุก route ใต้ `/api` ต้องกำหนดกฎใน `ACCESS_POLICY` ที่ [access-policy.ts](file:///C:/Works/nktc-app/backend-elysia/src/middleware/access-policy.ts) (route ที่ไม่มีกฎถูกปฏิเสธ 403 อัตโนมัติ) พร้อมเทสต์ตรวจความครบถ้วนที่ [access-policy.test.ts](file:///C:/Works/nktc-app/backend-elysia/src/__tests__/access-policy.test.ts)
- **ป้องกัน Privilege Escalation**: บทบาทอื่นที่ได้รับสิทธิ์จัดการผู้ใช้หรือครูไม่สามารถแก้ไขบัญชี `Admin` หรือตั้งบทบาทเป็น `Admin` ได้ (`reachesAdmin`) และจัดการ `/permissions/roles` ได้เฉพาะ `Admin`
- **Data Scoping ระดับ Service**:
  - `VisitService.getAll` และ `getById` กรองเฉพาะห้องที่ปรึกษาเว้นแต่มี `visits.all` ที่ [visits/service.ts](file:///C:/Works/nktc-app/backend-elysia/src/modules/visits/service.ts)
  - `StaticsService.assertCanAccess` ตรวจสิทธิ์เจ้าของไฟล์รูปเยี่ยมบ้านและหลักฐานพฤติกรรมที่ [statics/service.ts](file:///C:/Works/nktc-app/backend-elysia/src/modules/statics/service.ts)
  - `UserService.getUserByIdentifier` คืนเฉพาะฟิลด์ที่ปลอดภัยสำหรับผู้ที่ไม่มีสิทธิ์ `accounts.read` และ mask `idCard` ที่ [users/service.ts](file:///C:/Works/nktc-app/backend-elysia/src/modules/users/service.ts)
  - `/audit-log/:username` และ `/users/audit-logs/:username` บังคับเจ้าของผ่าน `requireSelf`

### A02: Cryptographic Failures
- รหัสผ่านถูก hash ด้วย `Bun.password.hash` / `bcryptjs` (cost 10-12) และ `refreshToken` เก็บเฉพาะค่า hash
- Cookies (`nktc_access`, `nktc_refresh`) ตั้งค่า `httpOnly: true`, `sameSite: 'strict'`, `secure: true` (ใน production) ที่ [auth-cookies.ts](file:///C:/Works/nktc-app/frontend/src/server/auth-cookies.ts)
- เพิ่ม helper เข้ารหัสระดับฟิลด์ **AES-256-GCM** ที่ [field-crypto.ts](file:///C:/Works/nktc-app/backend-elysia/src/libs/field-crypto.ts) พร้อมเทสต์ [field-crypto.test.ts](file:///C:/Works/nktc-app/backend-elysia/src/__tests__/field-crypto.test.ts)
- **สิ่งที่ต้องยืนยันระดับ Deployment**: ตั้ง `DATA_ENCRYPTION_KEY`, บังคับ HTTPS/TLS, และเปิด Encryption-at-Rest บน PostgreSQL/Object Storage/Backup

### A03: Injection
- Query ฐานข้อมูลใช้ Prisma parameterized queries ทั้งหมด รวมถึง `$executeRaw` แบบ tagged template parameter ใน [privacy/service.ts](file:///C:/Works/nktc-app/backend-elysia/src/modules/privacy/service.ts)
- Input validation ด้วย Elysia TypeBox (backend) และ Zod (frontend)
- `StaticsService.toObjectName` กรอง segment ด้วย `SAFE_SEGMENT` และบล็อก `..` ป้องกัน path traversal และ header injection

### A04: Insecure Design
- มีเอกสาร Threat Model ที่ [THREAT-MODEL.md](file:///C:/Works/nktc-app/THREAT-MODEL.md)
- Rate limiting บน `/auth/login`, `/auth/refresh`, `/auth/register`, และ `/auth/prepare-better-auth` ที่ [rate-limiter.ts](file:///C:/Works/nktc-app/backend-elysia/src/middleware/rate-limiter.ts)
- บังคับเปลี่ยนรหัสผ่านเริ่มต้นด้วย `mustChangePassword` ใน [AuthGuard.tsx](file:///C:/Works/nktc-app/frontend/src/@core/components/auth/AuthGuard.tsx)
- มีระบบ PDPA ครบ: หน้าสาธารณะ `/privacy`, Consent, DSAR Export JSON, DSAR Request Queue, และ Anonymization ที่ [privacy/service.ts](file:///C:/Works/nktc-app/backend-elysia/src/modules/privacy/service.ts)

### A05: Security Misconfiguration
- ปิด Swagger ใน production (`isDev`) และซ่อน stack trace เมื่อ status >= 500 ที่ [error-handler.ts](file:///C:/Works/nktc-app/backend-elysia/src/plugins/error-handler.ts)
- CORS ตรวจสอบ hostname แบบ exact match / subdomain เท่านั้นที่ [cors.ts](file:///C:/Works/nktc-app/backend-elysia/src/libs/cors.ts)
- ตัด fallback credential `"minioadmin"` ใน production ที่ [storage.ts](file:///C:/Works/nktc-app/backend-elysia/src/libs/storage.ts)
- เพิ่ม headers `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`, และ `Content-Security-Policy` พื้นฐานใน [next.config.ts](file:///C:/Works/nktc-app/frontend/next.config.ts)

### A06: Vulnerable and Outdated Components
- ผ่านการสแกนด้วย `npm audit`, `Semgrep`, `Trivy`, `OSV-Scanner`, และ `Gitleaks`
- เพิ่ม CI workflow อัตโนมัติที่ [security-scan.yml](file:///C:/Works/nktc-app/.github/workflows/security-scan.yml) (รันทุก PR, push `main`, และรายสัปดาห์) คู่กับ [secret-scan.yml](file:///C:/Works/nktc-app/.github/workflows/secret-scan.yml)

### A07: Identification and Authentication Failures
- รองรับ Better Auth, TOTP MFA (account lockout 5 ครั้ง/15 นาที), และ Passkey ที่ [better-auth.ts](file:///C:/Works/nktc-app/backend-elysia/src/libs/better-auth.ts)
- Legacy `/auth/login` ปฏิเสธเมื่อ `twoFactorEnabled === true`
- เปลี่ยนรหัสผ่านเพิกถอน `refreshToken`, ลบ `AuthSession`, และล้าง `authUserCache` ทั้งใน `AuthService.updatePassword` และ `UserService.updatePassword`
- หน้า `/login` ตรวจสอบ session ที่มีอยู่และ redirect อัตโนมัติ (กัน loop ที่ `returnUrl=/login`)

### A08: Software and Data Integrity Failures
- ป้องกันการแก้/ลบ `audit_log` ด้วย PostgreSQL trigger `trg_audit_log_append_only` ([setup-audit-log-trigger.sql](file:///C:/Works/nktc-app/scripts/db/setup-audit-log-trigger.sql) และคู่มือ [AUDIT_LOG_TRIGGER.md](file:///C:/Works/nktc-app/docs/AUDIT_LOG_TRIGGER.md))
- Gitleaks CI ตรวจสอบ SHA256 ของ binary ก่อนใช้งานที่ [secret-scan.yml](file:///C:/Works/nktc-app/.github/workflows/secret-scan.yml)
- ไฟล์ spreadsheet ถูกตรวจสอบโครงสร้างก่อนนำเข้าที่ `backend-elysia/src/libs/spreadsheet-file.ts`

### A09: Security Logging and Monitoring Failures
- Helper กลาง [audit-log.ts](file:///C:/Works/nktc-app/backend-elysia/src/libs/audit-log.ts) บันทึก `createdBy` (`username`), `ipAddr`, และ `browser` อย่างสม่ำเสมอ
- บันทึกเหตุการณ์สำคัญทั้งการแก้ไขข้อมูล (mutation), การเข้าสู่ระบบ/MFA/Passkey, Consent/DSAR, และการเปิดดูข้อมูลอ่อนไหว (`VIEW_VISIT`, `VIEW_STUDENT_PROFILE`, `VIEW_USER_PROFILE`, `VIEW_STATIC_FILE`, `DOWNLOAD_STATIC_FILE`)
- ปิดบังค่า `PRIVATE_FIELDS` ไม่ให้บันทึกซ้ำใน `oldValue`/`newValue` และมี index 4 ตัวบน `audit_log`
- มีสคริปต์ Retention Policy แบบ dry-run ที่ [audit-log-retention.ts](file:///C:/Works/nktc-app/backend-elysia/src/scripts/audit-log-retention.ts)
- `PinoLogger` censor ฟิลด์ secret/token/password ที่ [pino-logger.ts](file:///C:/Works/nktc-app/backend-elysia/src/infrastructure/logging/pino-logger.ts)

### A10: Server-Side Request Forgery (SSRF)
- [proxy-backend-request.ts](file:///C:/Works/nktc-app/frontend/src/server/proxy-backend-request.ts) และ `frontend/src/app/api/avatar-proxy/[...path]/route.ts` ชี้ไปยัง `backendServerConfig.url(...)` เท่านั้น และบล็อก `..`, `?` รวมถึงบังคับ prefix `statics/` ไม่รับ URL ปลายทางจากผู้ใช้

---

## ข้อแนะนำเพิ่มเติมสำหรับ Production

ดูรายการตรวจสอบก่อนขึ้น Production และข้อกำหนดองค์กร PDPA ฉบับเต็มได้ที่ [PDPA_AND_SECURITY_CHECKLIST.md](file:///C:/Works/nktc-app/docs/PDPA_AND_SECURITY_CHECKLIST.md)
