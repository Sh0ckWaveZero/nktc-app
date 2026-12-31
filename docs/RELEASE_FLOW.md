# แนวทาง Branch, Tag และ Release Notes - NKTC Student Management System

เอกสารนี้กำหนดขั้นตอนการจัดการ Branch, การออก Version Tag และการปล่อยขึ้น Production ของโปรเจกต์ `nktc-app` โดยใช้รูปแบบ **GitHub Flow (`main` เดียว) + Manual GitHub Release (SemVer)**

---

## 1. โครงสร้าง Branch ที่ใช้งาน

```mermaid
flowchart LR
    F["feat/*, fix/*, chore/*, hotfix/*"] --> PR["Pull Request"]
    PR --> CHECKS["CI + Security Scan + Secret Scan"]
    CHECKS --> MAIN["main (ยังไม่ Deploy Prod)"]
    MAIN --> REL["Create Release & Tag (vMAJOR.MINOR.PATCH)"]
    REL --> PROD["Deploy Production (self-hosted)"]
```

- **`main`**: สายหลักเดียว (Source of Truth) ทุก PR ต้องผ่าน `CI`, `Security Scan` และ `Secret Scan` ก่อน merge **การ merge เข้า `main` จะไม่ deploy Production อัตโนมัติ**
- **Branch ทำงานระยะสั้น** (แตกจาก `main` และลบหลัง merge):
  - `feat/<name>` สำหรับฟีเจอร์ใหม่
  - `fix/<name>` สำหรับแก้บั๊กทั่วไป
  - `chore/<name>` สำหรับงานปรับโครงสร้าง, CI/CD, เอกสาร หรือ dependency
  - `hotfix/<name>` สำหรับแก้ปัญหาเร่งด่วนบน Production
- ไม่ใช้ `dev` ถาวร (เนื่องจากมี Production และ self-hosted runner ชุดเดียว ช่วยลดความซับซ้อนในการแก้ conflict ระหว่าง branch)

---

## 2. การกำหนดเลขเวอร์ชัน (SemVer)

ใช้รูปแบบ `vMAJOR.MINOR.PATCH` ตาม [Semantic Versioning](https://semver.org/):
- **PATCH** (`1.0.5` -> `1.0.6`): แก้บั๊ก, แพตช์ความปลอดภัยย่อย, ปรับปรุงเอกสาร/UI เล็กน้อย
- **MINOR** (`1.0.5` -> `1.1.0`): เพิ่มฟีเจอร์ใหม่ที่เข้ากันได้กับเวอร์ชันเดิม
- **MAJOR** (`1.0.5` -> `2.0.0`): เปลี่ยนแปลงที่ไม่รองรับของเดิม (breaking changes)

โปรเจกต์มีสคริปต์ช่วยอัปเดตเลขเวอร์ชันใน `package.json` ทั้ง 3 ไฟล์ (`root`, `frontend`, `backend-elysia`) พร้อมกัน:

```bash
bun run version:status   # ดูเวอร์ชันปัจจุบัน
bun run version:patch    # เพิ่ม PATCH
bun run version:minor    # เพิ่ม MINOR
bun run version:major    # เพิ่ม MAJOR
bun run version:set 1.1.0
```

> ปัจจุบัน `package.json` อยู่ที่ `1.0.5` แนะนำให้ tag แรกเริ่มที่ `v1.0.6` หรือ `v1.1.0` ตามขนาดการเปลี่ยนแปลง

---

## 3. ขั้นตอนการออก Release และ Deploy Production

1. **รวมงานเข้า `main`**
   - เปิด PR เข้า `main` และตรวจสอบว่า `CI`, `Security Scan`, `Secret Scan` ผ่านครบทั้งหมด
   - หากต้องการอัปเดตเลขเวอร์ชันใน `package.json` ให้รัน `bun run version:minor` (หรือ `patch` / `major`) แล้ว merge เข้า `main` ใน PR release ก่อนติด tag
2. **ตรวจสอบความพร้อมก่อนปล่อย (Pre-Release Checklist)**
   - สำรองฐานข้อมูล Production (`pg_dump -Fc`) หากรอบนี้มี Prisma migration หรือ script แก้ไขข้อมูล
   - ตรวจสอบ GitHub Secret `BACKEND_ENV` และ `FRONTEND_ENV` หากมีการเพิ่ม env ใหม่ (เช่น `DATA_ENCRYPTION_KEY`)
   - สำรอง `DATA_ENCRYPTION_KEY` ใน Password Manager ทุกครั้งที่มีการสร้างหรือหมุนเวียนกุญแจ
   - หมายเหตุ: `deploy/deploy.sh` จะรัน `prisma migrate deploy` และ `dist/scripts/encrypt-id-cards.js --confirm` ให้อัตโนมัติ (fail-fast หากขาด `DATA_ENCRYPTION_KEY`)
3. **สร้าง Tag และ Release Notes บน GitHub**
   - ไปที่แท็บ **Releases** -> **Draft a new release**
   - ช่อง **Choose a tag**: กรอก `vMAJOR.MINOR.PATCH` (เช่น `v1.1.0`) และเลือก Target เป็น `main`
   - กด **Generate release notes** (GitHub จะจัดหมวดหมู่อัตโนมัติตาม [`.github/release.yml`](../.github/release.yml): Security & PDPA, Features, Bug Fixes, Dependencies, Maintenance & Docs)
   - เพิ่มหัวข้อ **Deployment Notes** ใน release note หากมี:
     - Migration ใหม่
     - Environment variable ใหม่ที่ต้องเพิ่ม
     - การเปลี่ยนแปลงสิทธิ์การใช้งานหรือ PDPA
     - ขั้นตอน manual เพิ่มเติม (ถ้ามี)
4. **กด Publish Release**
   - Workflow [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) จะตรวจสอบรูปแบบ tag (`vMAJOR.MINOR.PATCH`), checkout tag นั้น และ deploy ขึ้น Production อัตโนมัติ
   - ติดตามผลได้ที่แท็บ **Actions** และตรวจ **Production Deploy Summary** ที่สร้างไว้ใน run

---

## 4. ขั้นตอน Hotfix (แก้ด่วนบน Production)

1. แตก branch `hotfix/<name>` จาก `main` (หรือจาก tag ล่าสุดที่รันบน Production)
2. แก้ไข ทดสอบ (`tsc`, ESLint, tests) และเปิด PR เข้า `main`
3. หลัง checks ผ่านครบและ merge เข้า `main` แล้ว ให้ออก patch release ใหม่ เช่น `v1.1.1`
4. กด **Publish release** เพื่อ deploy ขึ้น Production

---

## 5. การ Rollback

1. ไปที่ GitHub -> **Actions** -> **Deploy** -> **Run workflow**
2. ช่อง `ref`: ใส่ tag เวอร์ชันก่อนหน้าที่ใช้งานได้ปกติ (เช่น `v1.0.6`)
3. กด **Run workflow**
4. *ข้อควรระวัง:* หาก release ใหม่มี Prisma migration ที่เปลี่ยนโครงสร้างตารางแบบย้อนกลับไม่ได้ ต้องประเมิน schema และ restore จาก backup ก่อน rollback

---

## 6. การตั้งค่า GitHub Repository ที่แนะนำ

1. **Branch protection / Ruleset สำหรับ `main`**
   - Require a pull request before merging
   - Require status checks to pass before merging (เลือกครบ 7 checks จาก [CI_CD_FLOW.md](./CI_CD_FLOW.md))
   - Block force pushes และ deletion
2. **Tag ruleset สำหรับ `v*`**
   - ป้องกันการลบหรือ force-update release tag ที่ publish แล้ว (`Restrict deletions`, `Restrict updates`)
3. **Environment `production`**
   - ตั้ง Required reviewers หากต้องการขั้นตอนอนุมัติซ้ำก่อน self-hosted runner เริ่ม deploy
