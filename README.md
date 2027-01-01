# 🏫 NKTC Student Management System

ระบบจัดการและดูแลช่วยเหลือนักเรียนของวิทยาลัยเทคนิค - ระบบครบวงจรสำหรับการบริหารจัดการข้อมูลนักเรียน การเช็คชื่อ การประเมินพฤติกรรม และการเยี่ยมบ้าน

## ✨ ฟีเจอร์หลักที่มีในระบบ

### 👥 การจัดการผู้ใช้งาน

- **นักเรียน** - จัดการข้อมูลส่วนตัว, ประวัติการศึกษา, สถานะการเรียน
- **ครู/บุคลากร** - จัดการข้อมูลครู, การมอบหมายงาน, การดูแลนักเรียน
- **ผู้ดูแลระบบ** - จัดการระบบ, สิทธิ์การเข้าถึง, การตั้งค่า

### 🏫 การจัดการข้อมูลการศึกษา

- **แผนกวิชา** - จัดการแผนกต่างๆ ในวิทยาลัย
- **สาขาวิชา** - จัดการสาขาวิชาและหลักสูตร
- **ห้องเรียน** - จัดการห้องเรียนและการจัดกลุ่มนักเรียน
- **ระดับชั้น** - จัดการระดับการศึกษา (ปวช., ปวส.)
- **ปฏิทินการศึกษา** - ผู้ดูแลกำหนดวันเปิดเทอม 1 และ 2 แยกตามปีการศึกษา เลือกเริ่มสัปดาห์วันจันทร์หรือวันเปิดเทอม และจัดการวันหยุด/กิจกรรม/สอบ/ประชุม โดยปฏิทินคำนวณ ปวส. 15 สัปดาห์และ ปวช. 18 สัปดาห์อัตโนมัติ

### ✅ ระบบเช็คชื่อ

- **เช็คชื่อหน้าเสาธง** - เช็คชื่อประจำวันในตอนเช้า
- **เช็คชื่อกิจกรรม** - เช็คชื่อในกิจกรรมพิเศษต่างๆ
- **รายงานการเช็คชื่อ** - รายวัน, รายสัปดาห์, รายเดือน
- **สถิติการเข้าเรียน** - วิเคราะห์แนวโน้มการเข้าเรียน

### 🏆 ระบบประเมินพฤติกรรม

- **บันทึกความดี** - บันทึกพฤติกรรมดีของนักเรียน (รายบุคคล/รายกลุ่ม)
- **บันทึกพฤติกรรมไม่เหมาะสม** - บันทึกพฤติกรรมที่ต้องปรับปรุง
- **ระบบคะแนนพฤติกรรม** - คำนวณและจัดอันดับคะแนนพฤติกรรม
- **รายงานพฤติกรรม** - สรุปผลการประเมินพฤติกรรม

### 🏠 ระบบเยี่ยมบ้าน

- **การจัดการการเยี่ยมบ้าน** - วางแผนและบันทึกการเยี่ยมบ้าน
- **แบบสำรวจ** - แบบฟอร์มสำรวจสภาพครอบครัวและสิ่งแวดล้อม
- **รายงานการเยี่ยมบ้าน** - สรุปผลการเยี่ยมบ้านและข้อเสนอแนะ

### 📊 ระบบรายงานและสถิติ

- **Dashboard** - ภาพรวมข้อมูลสำคัญ
- **รายงานการเช็คชื่อ** - สถิติการเข้าเรียนแบบละเอียด
- **รายงานพฤติกรรม** - วิเคราะห์แนวโน้มพฤติกรรมนักเรียน
- **รายงานสำหรับผู้บริหาร** - ข้อมูลสำหรับการตัดสินใจ

### 🔒 ระบบความปลอดภัย

- **Authentication & Authorization** - ระบบล็อกอินด้วยรหัสผ่าน, MFA (TOTP / Backup Code), Passkey (รองรับ Conditional UI) และจัดการสิทธิ์แบบ RBAC
- **Secret Protection** - ตรวจจับ key/secret หลุดอัตโนมัติด้วย Gitleaks (`.github/workflows/secret-scan.yml`) ร่วมกับ GitHub Secret Scanning และ Push Protection
- **Threat Model** - เอกสารสรุปขอบเขตความเสี่ยงและ invariants อยู่ที่ `THREAT-MODEL.md`
- **Audit Log** - บันทึกการใช้งานระบบและการเปลี่ยนแปลงสิทธิ์/บัญชีสำคัญ
- **Rate Limiting** - ป้องกันการใช้งานเกินขีดจำกัด (เชื่อถือ `cf-connecting-ip` เฉพาะเมื่อกำหนด `TRUST_CF_HEADERS=true`)
- **Data Encryption** - เข้ารหัสข้อมูลสำคัญ

## 🏗️ โครงสร้างโปรเจกต์

```
nktc-app/
├── frontend/          # Next.js 16.5.3 + React 19.3.1 + TypeScript + Material-UI 9.6.0
├── backend-elysia/    # Elysia 1.4.34 + TypeScript + Prisma 7.10.1 + PostgreSQL
├── turbo.json         # Turbo Repo configuration
├── package.json       # Root package.json (Monorepo)
└── bun.lock          # Bun lockfile
```

## 🚀 การติดตั้งและรัน

### ข้อกำหนดระบบ

- Node.js >= 18.0.0
- Bun >= 1.0.0
- PostgreSQL
- [Silo](https://github.com/pgsty/silo) (`pgsty/silo` — MinIO fork ที่ community ดูแลต่อ สำหรับ file storage)

### การติดตั้ง Dependencies

```bash
# ติดตั้ง dependencies ทั้งหมดใน monorepo
bun install

# ติดตั้งเฉพาะ workspace
bun install --cwd frontend
bun install --cwd backend-elysia
```

### การรันโปรเจกต์

```bash
# รัน frontend + backend local พร้อมกัน
# backend local จะใช้ port 3001 ก่อน และถ้าชนจะขยับไป port ถัดไปอัตโนมัติ
# frontend proxy จะชี้ไป backend port ที่ถูกเลือกให้อัตโนมัติ
# ต้องมี PostgreSQL/Silo ของ backend1 stack รันอยู่ที่ 5434 และ 9010/9011
bun run dev

# รันแบบ TUI (Terminal User Interface - สวยงามแต่ copy text ยาก)
bun run dev:tui

# รันแบบ stream (แสดงผล log แบบ text ธรรมดา - copy text ได้ง่าย)
bun run dev:stream

# รัน frontend เท่านั้น (เหมาะเมื่อ backend Docker รันอยู่แล้วที่ localhost:3001)
bun run dev:frontend

# รัน backend เท่านั้น (http://localhost:3001)
bun run dev:backend
```

### เลือก Environment และแยกไฟล์ให้ Frontend/Backend

คัดลอก `.env.example` เป็น `.env` ที่ root ไฟล์เดียว แล้วเก็บค่า `local` และ `prod` ไว้ใน block ที่มี marker:

```dotenv
# >>> NKTC_ENV:local
KEY=value
# <<< NKTC_ENV:local

# >>> NKTC_ENV:prod
# KEY=value
# <<< NKTC_ENV:prod
```

เมื่อเลือก environment script จะเปิดบรรทัดของ block ที่เลือก เติม `#` ให้ block อื่นอัตโนมัติ และรันคำสั่งของ environment ต่อทันที โดยไม่ถามว่าจะรัน service ใด

จากนั้นใช้ script กลางของโปรเจกต์:

```bash
# เลือก environment แบบ interactive แล้วรัน dev:tui อัตโนมัติเมื่อเลือก local
bun run env

# ดู environment ล่าสุดที่จำไว้
bun run env:status

# ใช้แบบไม่ต้องถาม (local จะรัน dev:tui, prod จะรัน start)
bun run env -- --env local
bun run env -- --env prod
```

Script จะแสดงชื่อ `NKTC Student Management System`, แยกเฉพาะตัวแปร `NEXT_PUBLIC_*` และ frontend settings ไปที่ `frontend/` ส่วนค่า database/auth/storage จะไปที่ `backend-elysia/`, พร้อมจำค่าปัจจุบันไว้ใน `.dev/current-env.json` (ไฟล์ local ที่ไม่ถูก commit) และไม่แสดงค่า secret ใน log

แต่ละแอปใช้ env runtime เพียงไฟล์เดียวคือ `frontend/.env` และ `backend-elysia/.env`; เมื่อสลับ `local/prod` script จะเขียนค่าที่เลือกทับลงสองไฟล์นี้ ไม่มีไฟล์ profile เพิ่ม

ตัวแปรควบคุมการสมัครสมาชิกของ legacy endpoint (`POST /api/auth/register`):

- `ALLOW_REGISTRATION=true` เปิดให้สมัครใน production; ค่าอื่นหรือไม่ตั้งค่าจะปิดการสมัคร
- `REGISTRATION_SECRET` เป็น optional backend-only secret; ถ้าตั้งค่า request ต้องส่ง header `x-registration-secret` ให้ตรงกัน

สองค่านี้ไม่ใช่ Better Auth sign-up เพราะ Better Auth ปิด `/sign-up/email` ไว้ และไม่ควรเปิด secret ฝั่ง frontend

### การ Build

```bash
# Build ทั้งสองโปรเจกต์
bun run build

# Build แยกกัน
bun run build:frontend
bun run build:backend
```

### การ Lint และ Test

```bash
# Lint ทั้งหมด
bun run lint

# Test ทั้งหมด
bun run test
```

## 🚢 Deployment

Production deployment แบบ Docker app-only ถูกแยกไว้ที่:

- `docs/deploy/docker-app-only.md`
- `deploy/deploy.sh`

แนวทางนี้จะ:

- เปิด public แค่ `frontend` ผ่าน Cloudflare Tunnel
- ไม่ publish `backend` ออก host
- ใช้ external `Postgres` และ `Silo`
- ใช้ `bun run prisma:migrate:deploy` (ตรวจฐานเดิมก่อนเรียก Prisma) สำหรับ Production database

คำสั่งลัด:

```bash
bun run deploy:x86
bun run deploy:pi4
```

## 🎛️ Turbo UI Modes

Turbo Repo รองรับ UI modes ต่างๆ สำหรับการแสดงผล:

- **Stream Mode** (default): แสดงผล log แบบ text ธรรมดา สามารถ copy text ได้ง่าย
- **TUI Mode**: Terminal User Interface ที่สวยงาม แต่ copy text ได้ยาก

```bash
# เปลี่ยน UI mode ได้ตามต้องการ
bun run dev:stream  # สำหรับ copy text
bun run dev:tui     # สำหรับ UI ที่สวยงาม
```

## 🛠️ เทคโนโลยีที่ใช้

### Frontend Stack

- **Next.js 16.x** - React Framework with App Router + Turbopack
- **React 19.x** - UI Library with latest features
- **TypeScript 5.9.x** - Type Safety และ Developer Experience
- **Material-UI (MUI) 7.x** - UI Component Library
- **Zustand 5.x** - Lightweight State Management
- **React Hook Form 7.x** - Form Management และ Validation
- **TanStack Query 5.x** - Server State Management
- **Iconify** - Icon System
- **Recharts** - Data Visualization
- **Yup / Zod** - Schema Validation

### Backend Stack

- **Elysia 1.x** - Fast Bun-native Web Framework
- **TypeScript 5.9.x** - Type Safety สำหรับ Backend
- **Prisma 7.x** - Modern Database ORM
- **PostgreSQL** - Primary Relational Database
- **MongoDB** - Secondary NoSQL Database (สำหรับ Audit Logs)
- **@elysiajs/jwt** - JWT Authentication
- **@elysiajs/swagger** - Swagger/OpenAPI Documentation
- **Silo** (`pgsty/silo`) - S3-Compatible Object Storage ผ่าน `Bun.S3Client`
- **Pino** - High-performance Logger

### DevOps & Tools

- **Turbo Repo** - High-performance Monorepo Management
- **Bun** - Fast Package Manager & JavaScript Runtime
- **Docker** - Containerization
- **Docker Compose** - Multi-container Development
- **ESLint** - Code Linting และ Quality
- **Prettier** - Code Formatting
- **Husky** - Git Hooks
- **GitHub Actions** - CI/CD Pipeline

### Security & Performance

- **Elysia CORS** - Cross-Origin Resource Sharing
- **Rate Limiting** - API Rate Protection
- **UA Parser JS** - User Agent Analysis
- **Bun Runtime** - Fast JavaScript/TypeScript Runtime

## 📱 หน้าจอและฟังก์ชันการทำงาน

### 🏠 หน้าหลัก (Dashboard)

- ภาพรวมข้อมูลสำคัญของระบบ
- สถิติการเช็คชื่อรายวัน
- สรุปคะแนนพฤติกรรม
- ข้อมูลนักเรียนและครู

### 👥 จัดการข้อมูลบุคคล

- **รายชื่อครู/บุคลากร** - ดู แก้ไข เพิ่ม ข้อมูลครูและบุคลากร
- **รายชื่อนักเรียน** - ดู แก้ไข เพิ่ม ข้อมูลนักเรียน
- **ข้อมูลส่วนตัว** - จัดการข้อมูลส่วนตัวของผู้ใช้งาน

### ⚙️ การตั้งค่าระบบ

- **ห้องเรียน** - จัดการห้องเรียนและการจัดกลุ่ม
- **สาขาวิชา** - จัดการสาขาวิชาและหลักสูตร
- **ปฏิทิน** - จัดการปฏิทินกิจกรรม

### ✅ ระบบเช็คชื่อ

- **เช็คชื่อหน้าเสาธง** - เช็คชื่อประจำวันตอนเช้า
- **เช็คชื่อกิจกรรม** - เช็คชื่อกิจกรรมพิเศษ

### 🌟 ระบบบันทึกพฤติกรรม

- **บันทึกความดี** (รายบุคคล/รายกลุ่ม)
- **บันทึกพฤติกรรมไม่เหมาะสม** (รายบุคคล/รายกลุ่ม)

### 🏠 ระบบเยี่ยมบ้าน

- **รายชื่อนักเรียน** - เลือกนักเรียนที่จะเยี่ยมบ้าน
- **บันทึกการเยี่ยมบ้าน** - บันทึกผลการเยี่ยมบ้าน

### 📊 รายงานต่างๆ

- **รายงานเช็คชื่อ-เช้า** (รายวัน, รายงานสรุป)
- **รายงานเช็คชื่อกิจกรรม** (รายวัน, รายงานสรุป)
- **รายงานความดี** (ทั้งหมด)
- **รายงานพฤติกรรมไม่เหมาะสม** (ทั้งหมด)

### 👨‍💼 สำหรับผู้ดูแลระบบ

- **รายงานเช็คชื่อเช้า** (รายวัน, รายสัปดาห์, รายเดือน)
- **รายงานเช็คชื่อกิจกรรม** (รายวัน, รายสัปดาห์, รายเดือน)

### 🎓 สำหรับนักเรียน

- **หน้าหลัก** - ภาพรวมข้อมูลส่วนตัว
- **รายงานการเช็คชื่อ** - ดูประวัติการเช็คชื่อของตนเอง
- **รายงานความดี** - ดูคะแนนความดีที่ได้รับ
- **รายงานความประพฤติ** - ดูบันทึกพฤติกรรมของตนเอง
- **ลำดับคะแนนความดี** - ดูอันดับคะแนนความดี
- **ลำดับคะแนนความประพฤติ** - ดูอันดับคะแนนความประพฤติ
- **ประกาศผลการเรียน** - ลิงก์ไปยังระบบผลการเรียนภายนอก

## 🗄️ โครงสร้างฐานข้อมูล

### หลักการออกแบบ

- **PostgreSQL** - ฐานข้อมูลหลักสำหรับข้อมูลหลัก
- **MongoDB** - ฐานข้อมูลรองสำหรับ Audit Logs และ Analytics
- **Prisma ORM** - จัดการฐานข้อมูลทั้งสองแบบ

### โมเดลข้อมูลหลัก

- **User** - ข้อมูลผู้ใช้งานระบบ
- **Account** - ข้อมูลส่วนตัวของผู้ใช้
- **Student** - ข้อมูลนักเรียน
- **Teacher** - ข้อมูลครูและบุคลากร
- **Department** - แผนกวิชา
- **Program** - สาขาวิชา
- **Classroom** - ห้องเรียน
- **Level** - ระดับชั้น
- **LevelClassroom** - ระดับชั้นเรียนรายสาขา
- **ReportCheckIn** - รายงานการเช็คชื่อ
- **ActivityCheckInReport** - รายงานการเช็คชื่อกิจกรรม
- **GoodnessIndividual** - บันทึกความดีรายบุคคล
- **BadnessIndividual** - บันทึกพฤติกรรมไม่เหมาะสมรายบุคคล
- **VisitStudent** - บันทึกการเยี่ยมบ้าน

## 🔧 การตั้งค่าสภาพแวดล้อม

### Frontend Environment Variables (.env)

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_EDUCATION_YEARS=2566

# App Configuration
NEXT_PUBLIC_APP_NAME="NKTC Student Management"
NEXT_PUBLIC_APP_VERSION="1.0.0"
```

### Backend Environment Variables (.env)

```env
# Application
NODE_ENV=development
PORT=3001
APP_NAME="NKTC Backend API"

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/nktc_db"
MONGODB_DATABASE_URL="mongodb://localhost:27017/nktc_mongo"

# Authentication
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_EXPIRES_IN="7d"

# File Storage (Silo; MINIO_* names kept for compatibility)
MINIO_ENDPOINT="localhost"
MINIO_PORT=9000
MINIO_ACCESS_KEY="minioadmin"
MINIO_SECRET_KEY="minioadmin"
MINIO_USE_SSL=false
MINIO_BUCKET_NAME="nktc-uploads"

# Security
BCRYPT_SALT_ROUNDS=12
RATE_LIMIT_TTL=60
RATE_LIMIT_LIMIT=100

# CORS
CORS_ORIGIN="http://localhost:3000"
CORS_CREDENTIALS=true
```

### Database Setup

```bash
# PostgreSQL (Primary Database)
createdb nktc_db

# MongoDB (Secondary Database)
# ใช้สำหรับ Audit Logs และ Analytics

# Prisma Commands
bun run prisma:generate        # Generate Prisma Client
bun run prisma:migrate         # Run database migrations
bun run prisma:push           # Push schema to database
bun run seed                  # Seed database with initial data
```

## 🛠️ คำสั่งที่มีใช้งาน

### Root Commands (Monorepo)

```bash
# Development
bun run dev                   # รันทั้ง frontend และ backend
bun run dev:stream           # รันแบบ stream mode (copy text ได้)
bun run dev:tui              # รันแบบ TUI mode (สวยงาม)
bun run dev:frontend         # รัน frontend เท่านั้น
bun run dev:backend          # รัน backend เท่านั้น

# Build
bun run build                # Build ทั้งสองโปรเจกต์
bun run build:frontend       # Build frontend เท่านั้น
bun run build:backend        # Build backend เท่านั้น

# Quality
bun run lint                 # Lint ทั้งหมด
bun run test                 # Test ทั้งหมด
```

### Backend (Elysia) Commands

```bash
# Development
bun run dev                  # รัน development server (Bun hot reload)
bun run build               # Build สำหรับ production
bun run start               # รัน production server

# Database
bun run prisma:generate     # Generate Prisma Client
bun run prisma:migrate      # Run migrations
bun run prisma:push         # Push schema to database
bun run seed                # Seed database
bun run recover-admin       # กู้คืนบัญชี Admin ฉุกเฉินผ่าน CLI (ดูรายละเอียดในสคริปต์)
```

## 📝 การพัฒนา

### Git Workflow

```bash
# สร้าง branch ใหม่
git checkout -b feature/new-feature

# Commit การเปลี่ยนแปลง
git add .
git commit -m "..."

# Push branch ปัจจุบันและเปิดหน้า PR จาก origin -> upstream
bun run pr

# หรือสร้าง PR ตรงผ่าน GitHub CLI โดยใช้ commit ล่าสุดมาเติม title/body
bun run pr:create
```

สคริปต์นี้จะอ่าน `origin` และ `upstream` จาก git remote ปัจจุบันโดยอัตโนมัติ ถ้า `gh` login อยู่คนละบัญชีกับ owner ของ `origin` สคริปต์จะให้สลับบัญชีผ่าน browser ก่อน push และจะเปิด PR เดิมถ้ายังเปิดอยู่ หาก branch ถูก merge ไปแล้วหรือยังไม่มี commit ใหม่เหนือ `upstream/main` สคริปต์จะหยุดและบอกขั้นตอนถัดไปแทนการเปิดหน้า compare ว่าง

### Code Style

- ใช้ ESLint และ Prettier สำหรับ code formatting
- ตั้งชื่อ branch ตาม convention: `feature/`, `fix/`, `chore/`
- เขียน commit message ตาม conventional commits
- ใช้ TypeScript สำหรับ type safety
- ใช้ SWC สำหรับ fast compilation
- หลังแก้โค้ด frontend ให้รัน `react-doctor` ก่อน commit (บน Windows ใส่ `--no-parallel` หาก worker ค้าง):
  `cd frontend && npx -y react-doctor@latest . --verbose --scope changed --no-parallel -y`

### GitHub Actions & Security Checks

- **Deploy** (`.github/workflows/deploy.yml`): ทำงานเมื่อ push เข้า `main` บน `[self-hosted, Linux, X64]`
- **Secret Scan** (`.github/workflows/secret-scan.yml`): ใช้ Gitleaks CLI `v8.30.1` (ตรวจ SHA256 และ `--redact`) โดย `push` รันบน `[self-hosted, Linux, X64]` และ `pull_request` รันบน `ubuntu-latest` เพื่อแยก fork PR ออกจากเครื่อง production
- **GitHub Security Settings**: เปิด `secret_scanning` และ `secret_scanning_push_protection` บน repository แล้ว

## 🤝 การมีส่วนร่วม

1. Fork โปรเจกต์
2. สร้าง feature branch
3. Commit การเปลี่ยนแปลง
4. Push ไปยัง branch
5. สร้าง Pull Request

## 📄 License

Apache-2.0 License

## 👨‍💻 ผู้พัฒนา

- **Midseelee** - Initial work

---

สร้างด้วย ❤️
