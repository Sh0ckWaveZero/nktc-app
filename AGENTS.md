# AGENTS.md

Codebase conventions and commands for agentic coding agents.

## Project Overview

NKTC Student Management System - Monorepo with Next.js frontend and ElysiaJS backend.

## Build Commands

```bash
# Install dependencies
bun install

# Development (both services)
bun run dev

# Development (individual)
bun run dev:frontend    # Next.js on :3000
bun run dev:backend     # ElysiaJS on :3001

# Build
bun run build
bun run build:frontend
bun run build:backend

# Lint
bun run lint
cd frontend && bun run lint

# Format
cd frontend && bun run format
cd backend-elysia && bun run format
```

## Test Commands

```bash
# Run all tests
bun run test

# Frontend tests (Vitest)
cd frontend
bun run test                    # Run all tests
bun run test -- path/to/test.spec.ts  # Run single test file
bun run test -- --run path/to/test.spec.ts  # Run once (no watch)
bun run test:ui                 # Open Vitest UI
bun run test:coverage           # Run with coverage

# Backend tests (Bun test)
cd backend-elysia
bun run test                     # Run all tests (bun test src/__tests__)
bun run test -- path/to/test.ts  # Run single test file
bun run test:watch               # Watch mode
bun run test:coverage            # With coverage
```

## Database Commands

```bash
cd backend-elysia
bun run prisma:generate    # Generate Prisma client
bun run prisma:migrate     # Run migrations
bun run prisma:push        # Push schema (dev)
bun run seed               # Seed database
```

## Code Style Guidelines

### TypeScript

- Use strict TypeScript (no `any` types)
- Declare types for all variables, parameters, and return values
- Use interfaces for React props
- Use Generic types when appropriate
- Avoid magic numbers - define constants

### Naming Conventions

|Type | Pattern | Example |
|------|---------|---------|
| Components | PascalCase | `StudentListPage` |
| Files | kebab-case | `student-list-page.tsx` |
| Variables/Functions | camelCase | `handleSubmit` |
| Constants | UPPERCASE | `API_BASE_URL` |
| Boolean variables | is/has/can prefix | `isLoading`, `hasError` |
| Event handlers | handle prefix | `handleClick` |
| Custom hooks | use prefix | `useStudents` |
| Query keys | entity-based | `queryKeys.students.list()` |

### Imports Order

```typescript
// 1. External packages (React, Next, MUI, etc.)
import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';

// 2. Internal aliases (@/)
import { queryKeys } from '@/libs/react-query/queryKeys';
import httpClient from '@//@core/utils/http';

// 3. Types (type keyword)
import type { StudentData } from '@/types/apps/studentTypes';

// 4. Relative imports
import { unwrapResponse } from './utils';
```

### React/Next.js

- Use functional components with hooks
- Use `const` for component declarations
- Extract business logic into custom hooks
- Use React Query for server state, Zustand for UI state
- Use React Hook Form + Zod (or Yup in legacy forms) for forms

### Material-UI & UI Design Conventions

- **Student identity** Use `StudentIdentity` from `@/components/student-identity` in student lists, tables, and mobile cards. Show the avatar beside the full name and the student code prefixed with `@` below it. Do not repeat the code in a separate column. Pass the internal student ID as `studentKey` for permission-aware profile links and the display code as `studentId`. Open profiles in the same tab. Pass `newTab` only while the page holds unsaved work that navigation would discard, such as ticked but unsaved attendance. Keep printed reports and exports in their required format.

- **App bar titles** For nested menu routes, show only the selected child menu label (e.g. `รายชื่อนักเรียน`). Omit the parent menu name, separators, and enclosing parentheses.
- **UI text** Do not use the middle dot (U+00B7) as a separator. Use spacing, layout, or natural wording to distinguish related information.
- **Loading states** Show a `Skeleton` in the shape of the final content, never a spinner or a "กำลังโหลด" text. Pass `loading` to `AppDataGrid` and `isLoading` to `PageHeader` so counts do not show 0 before the data arrives. Use `FormSkeleton` for forms. Give a skeleton block `role='status'` and a Thai `aria-label`. Keep spinners for buttons and file processing.
- **Page tables** Pass `fillHeight` to the main `AppDataGrid` of a page. The rows then scroll inside the table while the filters, header, and pager stay on the screen. Do not add `autoHeight` or a fixed `minHeight`. Leave `fillHeight` out of tables in dialogs, forms, dashboards, and pages with several sections.
- **Status badges** Use the shared `StatusBadge` from `@/@core/components/dashboard/StatusBadge` for all status labels. Set `tone` and `label` for the standard soft background and icon. Use `compact` for tight spaces and `icon` for a domain-specific symbol. Make shared visual changes in this component only. Keep interactive chips, filters, and notification counters separate.
- **Stat strips & dividers** For flat summary card strips, use `SHAPE_TOKENS.surface` and explicit `1px solid ${theme.palette.divider}` via `sx={(theme) => ...}` on both outer borders and responsive internal dividers (do not mix `border: 0` with `borderRight: { md: 1 }`, which falls back to `currentColor` on buttons). Do not add colored bottom accent bars (`::after`). Mark the active cell with `action.hover` and stronger font weight, and use `tabular-nums` for counts.
- **User identity** On user directories (`/apps/user/list`), combine avatar, full name, and `@username` into one clickable `ผู้ใช้งาน` column matching `StudentIdentity`, with status in its own `สถานะ` column.
- **Numeric integer inputs** Use `type='text'` with `inputMode: 'numeric'`, `pattern: '[0-9]*'`, and digit-only sanitization instead of `type='number'` so mouse-wheel scrolling cannot change values and browser spin arrows stay hidden.

- Prefer MUI components over custom HTML
- Use `sx` prop for styling (avoid CSS files)
- Use MUI breakpoints for responsive design
- **Backend Framework**: Backend is ElysiaJS (`backend-elysia`), NOT NestJS
- **MUI v9 Grid**: Do NOT use `item` prop on Grid. Use `<Grid size={{ xs: ..., md: ... }}>` and pass flex alignment in `sx`
- **MUI Typography**: Do NOT use deprecated `paragraph` prop. Use `gutterBottom` or `sx={{ mb: ... }}`
- **Icons**: Use `lucide-react` native SVG React components (or project wrappers in `@/@core/components/icon`)
- **60-30-10 Color System**: Apply 60-30-10 color ratio (60% Neutral Canvas, 30% Structural Surfaces, 10% Focal Accents), but do not render design-system explanation banners in user-facing UI

### State Management Pattern

```typescript
// Server State → React Query (for API data)
const { data, isLoading } = useStudents();

// Global UI State → Zustand (for app state)
const { user, setUser } = useAppStore();

// Simple API Actions → apiService (one-off requests)
await apiService.logout();

// Local State → useState/useReducer
const [open, setOpen] = useState(false);
```

### Error Handling

```typescript
// Use try-catch for async operations
try {
  const result = await apiCall();
} catch (error) {
  console.error('Operation failed:', error);
  toast.error('เกิดข้อผิดพลาด');
}

// React Query mutations
const { mutate } = useMutation({
  onSuccess: () => toast.success('สำเร็จ'),
  onError: (error) => toast.error(error.message),
});
```

### Testing Pattern (Vitest)

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('useStudents', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch students list', async () => {
    vi.mocked(httpClient.get).mockResolvedValue({ data: mockData });
    const { result } = renderHook(() => useStudents(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toEqual(mockData);
  });
});
```

## Import Aliases

### Frontend (tsconfig.json)

- `@/*` → `./src/*`
- `@/@core/*` → `./src/@core/*`
- `@/configs/*` → `./src/configs/*`
- `@/hooks/*` → `./src/hooks/*`
- `@/store/*` → `./src/store/*`
- `@/types/*` → `./src/types/*`
- `@/views/*` → `./src/views/*`
- `@/services/*` → `./src/services/*`

### Backend (tsconfig.json)

- `@/*` → `./src/*`
- `@apis/*` → `./src/apis/*`
- `@common/*` → `./src/common/*`
- `@config/*` → `./src/config/*`
- `@database/*` → `./src/database/*`
- `@utils/*` → `./src/utils/*`
- `@lib/*` → `./src/lib/*`
- `@middlewares/*` → `./src/middlewares/*`

## Key Files

| File | Purpose |
|------|---------|
| `frontend/src/@core/utils/http.ts` | HTTP client with auth interceptor |
| `frontend/src/configs/auth.ts` | API endpoints config |
| `frontend/src/libs/react-query/queryKeys.ts` | Centralized query keys |
| `frontend/src/hooks/queries/index.ts` | Query hooks exports |
| `backend-elysia/src/database/prisma/schema.prisma` | Database schema |

## Additional Rules

- Language: Thai responses, English code
- Do not use em dashes (U+2014) in UI text, placeholders, documentation, or responses.
- Do not add "Generated by", "Generated with", or "Co-authored-by" trailers/footers to commit messages, PR descriptions, or generated files.
- No unnecessary blank lines in functions
- One export per file (except utilities)
- Use early returns to avoid nesting
- Use JSDoc comments for public APIs (Thai with English keywords)
- Always run `react-doctor` on frontend changes before committing (on Windows, pass `--no-parallel` if parallel workers hang: `cd frontend && npx -y react-doctor@latest . --verbose --scope changed --no-parallel -y`).

## Pre-Push Verification Rules (Mandatory)

- **Re-run after the final edit**: Whenever any source or test file is created or edited (even a new `*.test.ts` or `*.spec.tsx` added after an earlier check), re-run typecheck and tests **after that final edit** before committing or pushing. Never rely on a check that ran earlier in the session.
- **Backend checks** (whenever `backend-elysia/` is touched):
  - Run `cd backend-elysia && bunx tsc --noEmit` (must exit 0 with zero errors, including test files). Avoid self-referential `typeof mockObj` types inside mock initializers (`TS7022`).
  - Run affected tests (and full suite before pushing) **isolated per file** to mirror `.github/workflows/ci.yml` and catch `mock.module` leakage.
  - Export every named symbol imported from a mocked module (e.g., always export `unscopedPrisma` alongside `prisma` when mocking `@/libs/prisma`, required by Bun 1.4.5 on CI).
- **Secret scanning rules (Gitleaks)**:
  - Never hardcode secret-like literals (long hex or base64 strings assigned to `*_KEY`, `*_SECRET`, `*_TOKEN`, etc.) in code or tests. Always generate dummy keys dynamically at runtime (e.g. `crypto.randomBytes(32).toString("base64")`).
  - When `gitleaks` is installed locally, run `gitleaks git --redact --no-banner --log-opts="origin/<branch>..HEAD"` before pushing. If a false-positive literal is pushed to a feature branch, rewrite the offending commit before merging rather than appending a follow-up commit (PR scans inspect the entire branch range).
- **Production deploy scripts**:
  - When changing Prisma migrations, schema, or deployment validation, review every affected assumption in `backend-elysia/prisma/deploy-migrations.ts`. Derive expected legacy schema values from completed, non-rolled-back migrations. For example, expect `Role.Executive` only after `20261231113000_add_executive_role` has completed.
  - Add regression tests in `backend-elysia/src/__tests__/migration-deploy.test.ts` for the state before migration, a repeat deploy after migration with nothing pending, and unexpected schema drift. Run `cd backend-elysia && bun test src/__tests__/migration-deploy.test.ts` before deployment. For migration changes, also run the migration command twice against a disposable representative database and verify the second run has no pending migrations. Never use production for this test.
  - Before deploying from main, verify it includes all fixes active in production, including fixes deployed from other branches. If a fix is missing, report it and avoid reverting it. Verify the actual DEPLOY_REF, deploy workflow result, container health, and public health endpoint separately from CI. Report unresolved migration warnings.
  - `deploy/backend-elysia.Dockerfile` does not copy `src/` into the runner image. Any script invoked by `deploy/deploy.sh` must be bundled into `dist/scripts/` by `backend-elysia`'s `build` script and tested via `bun dist/scripts/<name>.js`.
- **Frontend checks** (whenever `frontend/` is touched):
  - Run `cd frontend && bunx tsc --noEmit`, ESLint on changed files, and `cd frontend && bun run test -- --run` before pushing.
- **Automatic enforcement**: `.husky/pre-push` runs both frontend lint and backend `tsc --noEmit` before allowing a push.
