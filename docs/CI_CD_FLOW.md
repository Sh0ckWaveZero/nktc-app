# มาตรฐาน CI/CD Flow - NKTC Student Management System

เอกสารนี้อธิบายขั้นตอน GitHub Actions CI/CD ของโปรเจกต์ `nktc-app` ให้เป็นมาตรฐานเดียวกัน ปลอดภัย และแยก PR ภายนอกออกจาก self-hosted runner ที่ใช้ deploy production

---

## ภาพรวม Flow

```mermaid
flowchart LR
    PR["Pull Request"] --> CI["CI (ubuntu-latest)"]
    PR --> SEC["Security Scan (ubuntu-latest)"]
    PR --> GITLEAKS["Secret Scan (ubuntu-latest)"]
    CI --> MERGE["Merge to main"]
    SEC --> MERGE
    GITLEAKS --> MERGE
    MERGE --> POST["CI + Security + Secret Scan (self-hosted)"]
    MERGE --> DEPLOY["Deploy Production (self-hosted)"]
```

---

## รายการ Workflows

| Workflow | ไฟล์ | Trigger | Runner Policy | Timeout |
|---|---|---|---|---|
| **CI** | [ci.yml](file:///C:/Works/nktc-app/.github/workflows/ci.yml) | `pull_request`, `push main`, `workflow_dispatch` | PR -> `ubuntu-latest`, อื่นๆ -> `self-hosted` | 15-20 นาที |
| **Security Scan** | [security-scan.yml](file:///C:/Works/nktc-app/.github/workflows/security-scan.yml) | `pull_request`, `push main`, รายสัปดาห์, `workflow_dispatch` | PR -> `ubuntu-latest`, อื่นๆ -> `self-hosted` | 10-15 นาที |
| **Secret Scan** | [secret-scan.yml](file:///C:/Works/nktc-app/.github/workflows/secret-scan.yml) | `pull_request`, `push` | PR -> `ubuntu-latest`, อื่นๆ -> `self-hosted` | 10 นาที |
| **Deploy** | [deploy.yml](file:///C:/Works/nktc-app/.github/workflows/deploy.yml) | `push main`, `workflow_dispatch` | `self-hosted` (`production` environment) | 30 นาที |

---

## มาตรฐานความปลอดภัยที่ใช้ทุก Workflow

1. **Least Privilege**: ตั้ง `permissions: contents: read` และ `persist-credentials: false` ทุก checkout
2. **Fork PR Isolation**: งานจาก `pull_request` รันบน `ubuntu-latest` เพื่อไม่ให้โค้ดจาก PR เข้าถึง self-hosted runner ที่ถือ production secrets
3. **SHA Pinning**: GitHub Actions ทั้งหมด (`actions/checkout`, `oven-sh/setup-bun`) pin เป็น commit SHA เพื่อลดความเสี่ยง supply-chain
4. **Concurrency & Timeout**: ใช้ `concurrency` กับ `cancel-in-progress: true` (ยกเว้น `deploy.yml` ที่ตั้ง `false` เพื่อกัน deploy ชนกัน) และตั้ง `timeout-minutes` ทุกงาน
5. **Read-Only Container Mount**: Semgrep, Trivy, และ OSV-Scanner mount โค้ดแบบ `:ro`

---

## Branch Protection ที่แนะนำบน `main`

เปิด **Require status checks to pass before merging** และเลือกครบทั้ง 7 checks:

1. `Backend (Typecheck, Test, Build)`
2. `Frontend (Lint, Test, Build)`
3. `Gitleaks Secret Scan`
4. `Dependency Audit (Bun)`
5. `Semgrep SAST`
6. `Trivy Filesystem Scan`
7. `OSV-Scanner`

---

## คำสั่งทดสอบแบบเดียวกับ CI บนเครื่อง

```bash
# Backend
cd backend-elysia
bun run prisma:generate
bunx tsc --noEmit
bun run test
bun run build

# Frontend
cd ../frontend
bunx eslint src/
bun run test -- --run
bun run build
```
