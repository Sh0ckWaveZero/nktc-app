# NKTC Chronicle compact UI route checklist

รายการนี้ครอบคลุม `src/app/**/page.tsx` ทั้ง 52 ไฟล์ พร้อม route boundary และสถานะ render ที่ตรวจได้จริง ณ วันที่ 27 ธ.ค. 2569

## Shared implementation

- ใช้ Kanit ผ่าน `--font-app`, compact type scale, theme tokens และสี light/dark ที่คงการตั้งค่าของผู้ใช้
- ใช้ page header, cards, stat items, DataGrid desktop และ row cards บนจอเล็ก; ปรับ page gutters และลดพื้นที่ header
- คงเมนูและการเข้าถึงผ่าน ACL; account appearance มีขนาดตัวอักษรและฟอนต์ส่วนบุคคล (ตามระบบหรือ 6 ฟอนต์ไทย); Branding ไม่แก้ค่า fallback ของวิทยาลัย
- full width ใช้พื้นที่หลัง navigation/gutter; boxed ใช้กรอบกลาง 1440px ร่วมกับ header และ footer
- มี loading, empty, error และ status page สำหรับ route boundaries
- งานฟอร์ม ตัวกรอง dialogs/drawers และรายละเอียดรายงาน/บันทึก/เยี่ยมบ้านอยู่ในงานหน้าเฉพาะที่ทำคู่ขนาน ตรวจผลแยกจาก shared shell

คำย่อ: `shared` = ใช้ compact shell/tokens; `page` = มีการปรับหน้าเฉพาะใน working tree; `—` = ยังไม่มี test เฉพาะ route; `not run` = ยังไม่ได้ดูหน้านั้นใน browser

| Route | กลุ่ม/สิทธิ์ | Implementation | Tests | Visual desktop / mobile |
|---|---|---|---|---|
| `/login` | guest | shared + page | — | screenshot captured / screenshot captured |
| `/forgot-password` | guest | shared + page | — | not run / not run |
| `/register` | guest | shared + page | — | not run / not run |
| `/acl` | ACL `acl-page` | shared | — | not run / not run |
| `/apps/admin/reports/activity-check-in/daily` | admin report ACL | shared + page | `admin/reports` unit specs only | not run / not run |
| `/apps/admin/reports/activity-check-in/monthly` | admin report ACL | shared + page | `admin/reports` unit specs only | not run / not run |
| `/apps/admin/reports/activity-check-in/weekly` | admin report ACL | shared + page | `admin/reports` unit specs only | not run / not run |
| `/apps/admin/reports/check-in/daily` | admin report ACL | shared + page | `admin/reports` unit specs only | not run / not run |
| `/apps/admin/reports/check-in/monthly` | admin report ACL | shared + page | `admin/reports` unit specs only | not run / not run |
| `/apps/admin/reports/check-in/weekly` | admin report ACL | shared + page | `admin/reports` unit specs only | not run / not run |
| `/apps/admin/reports/statistics` | admin statistics ACL | shared + page | `level-percent`, `student-day-label` | not run / not run |
| `/apps/admin/reports/visit` | admin visit report ACL | shared + page | — | not run / not run |
| `/apps/record-badness/group` | record badness ACL | shared + page | — | not run / not run |
| `/apps/record-badness/individual` | record badness ACL | shared + page | — | not run / not run |
| `/apps/record-goodness/group` | record goodness ACL | shared + page | — | not run / not run |
| `/apps/record-goodness/individual` | record goodness ACL | shared + page | — | not run / not run |
| `/apps/reports/activity-check-in` | activity report ACL | shared + page | `check-in-payloads`, `report-load-failure` | not run / not run |
| `/apps/reports/activity-check-in/daily` | activity report ACL | shared + page | `check-in-payloads`, `report-load-failure` | not run / not run |
| `/apps/reports/activity-check-in/summary` | activity report ACL | shared + page | `check-in-payloads`, `report-load-failure` | not run / not run |
| `/apps/reports/badness/all` | badness report ACL | shared + page | — | not run / not run |
| `/apps/reports/badness/individual` | badness report ACL | shared + page | — | not run / not run |
| `/apps/reports/badness/summary` | badness report ACL | shared + page | — | not run / not run |
| `/apps/reports/check-in` | check-in report ACL | shared + page | `check-in-payloads`, `report-load-failure` | not run / not run |
| `/apps/reports/check-in/daily` | check-in report ACL | shared + page | `check-in-payloads`, `report-load-failure` | not run / not run |
| `/apps/reports/check-in/summary` | check-in report ACL | shared + page | `check-in-payloads`, `report-load-failure` | not run / not run |
| `/apps/reports/goodness/all` | goodness report ACL | shared + page | `GoodnessSummaryReportPage` | not run / not run |
| `/apps/reports/goodness/individual` | goodness report ACL | shared + page | — | not run / not run |
| `/apps/reports/goodness/summary` | goodness report ACL | shared + page | `GoodnessSummaryReportPage` | not run / not run |
| `/apps/reports/student/badness-report` | student report ACL | shared + page | — | not run / not run |
| `/apps/reports/student/check-in-report` | student report ACL | shared + page | — | not run / not run |
| `/apps/reports/student/goodness-report` | student report ACL | shared + page | — | not run / not run |
| `/apps/settings/branding` | branding manage ACL | shared + page; no font controls | `BrandingSettingsPage` (font-free, preserves system fallback) | not run / not run |
| `/apps/settings/classroom` | system settings ACL | shared + page | `ResponsiveSettingsForms` | not run / not run |
| `/apps/settings/department` | department manage ACL | shared + page | `ResponsiveSettingsForms` | not run / not run |
| `/apps/settings/program` | program manage ACL | shared + page | `ResponsiveSettingsForms` | not run / not run |
| `/apps/student/add` | student ACL | shared + page | — | not run / not run |
| `/apps/student/edit/[id]` | student ACL | shared + page | — | not run / not run |
| `/apps/student/list` | student ACL | shared + page | `DataGridCards` | not run / not run |
| `/apps/student/overview` | student overview ACL | shared + page | — | not run / not run |
| `/apps/student/view/[id]` | student ACL | shared + page | `TimelineGoodness` | not run / not run |
| `/apps/teacher/list` | teacher ACL | shared + page | `TeacherListPage` | not run / not run |
| `/apps/user/view/[id]` | user ACL | shared + page | — | not run / not run |
| `/apps/visit/add` | visit ACL | shared + page | — | not run / not run |
| `/apps/visit/list` | visit ACL | shared + page | `VisitFormDialog` | not run / not run |
| `/apps/visit/sdq` | visit/SDQ ACL | shared + page | `sdq-scoring`, `SdqAssessmentPage` | not run / not run |
| `/home` | home ACL, role-specific dashboard | shared + page | responsive chart + teacher home utils | not run / not run |
| `/` | authenticated entry | redirects to `/home` | — | redirect confirmed in source |
| `/pages/account-settings` | authenticated account | shared + page; font preference in Appearance | `AccountTabs`, `TabAppearance`, `SettingsProvider` | not run / not run |
| `/pages/history` | authenticated account | shared + page | — | not run / not run |
| `/pages/security` | security ACL | shared + page | — | not run / not run |
| `/401` | error | shared status page | `StatusPage` | screenshot captured / screenshot captured |
| `/500` | error | shared status page | `StatusPage` | not run / not run |

## Route gaps from navigation config

- `/apps/calendar` is present in vertical navigation with `calendar-page`, but no `src/app/**/page.tsx`, rewrite, or route implementation was found. Kept as a reported gap.
- `/second-page` is present in horizontal navigation, but has no app page or rewrite. Kept as a reported gap.
- `/` is an intentional redirect to `/home`; it is not a missing page.

## Route-boundary files

| File | Implementation | Tests | Visual |
|---|---|---|---|
| `src/app/loading.tsx` | shared loading spinner | — | not run |
| `src/app/error.tsx` | route error boundary | `StatusPage` component coverage | not run |
| `src/app/global-error.tsx` | compact standalone status surface with retry | `StatusPage` component coverage | desktop `/401` screenshot; mobile `/401` screenshot |
| `src/app/not-found.tsx` | compact status surface with `/home` link | `StatusPage` component coverage | desktop `/401` screenshot; mobile `/401` screenshot |

## Verification record

- Automated test files found under `src/views` and shared UI: recorded by name in the route table; this is not a claim that every route has a route-level test.
- Automated verification after font and width updates: `bunx tsc --noEmit` passed; targeted ESLint passed; Vitest 59 files / 339 tests passed.
- Visual checks captured: `/401` at desktop and mobile; `/login` at desktop and mobile; isolated shared app surface fixture at desktop and mobile (page header, statistics, DataGrid and mobile row cards). The fixture is not an authenticated route. Mobile fixture had no horizontal overflow.
- Screenshot files: `/Users/sh0ckpro/.t3/userdata/browser-artifacts/browser-screenshot-localhost-my5ij30k-75038b96.png` (`/401` desktop), `/Users/sh0ckpro/.t3/userdata/browser-artifacts/browser-screenshot-localhost-my5ije87-8d72d6f8.png` (`/401` mobile), `/Users/sh0ckpro/.t3/userdata/browser-artifacts/browser-screenshot-localhost-my5ijktt-f87ceb0f.png` (login mobile), `/Users/sh0ckpro/.t3/userdata/browser-artifacts/browser-screenshot-localhost-my5ikaz4-d4fceea9.png` (login desktop), `/Users/sh0ckpro/.t3/userdata/browser-artifacts/browser-screenshot-localhost-my5ilmx6-4aa8d240.png` (shared fixture desktop), `/Users/sh0ckpro/.t3/userdata/browser-artifacts/browser-screenshot-localhost-my5iluf2-31aecd82.png` (shared fixture mobile).
- Direct browser check of account Appearance was redirected to login because the preview had no authenticated session. The UI choice/persistence and system-default font behavior were verified in component/provider tests instead. Authenticated live data routes were not available for direct browser inspection; route-level implementation/test coverage is recorded separately in the table.
