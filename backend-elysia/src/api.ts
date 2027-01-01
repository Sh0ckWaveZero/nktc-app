import { attendanceTasks } from "./modules/attendance-tasks";
import { notifications } from "./modules/notifications";
import { Elysia } from "elysia";
import { accessPolicy } from "./middleware/access-policy";
import { activityLog } from "./middleware/activity-log";
import { auth } from "./modules/auth";
import { users } from "./modules/users";
import { accounts } from "./modules/accounts";
import { levels } from "./modules/levels";
import { departments } from "./modules/departments";
import { programs } from "./modules/programs";
import { auditLog } from "./modules/audit-log";
import { visits } from "./modules/visits";
import { statistics } from "./modules/statistics";
import { reportCheckIn } from "./modules/report-check-in";
import { activityCheckIn } from "./modules/activity-check-in";
import { goodnessIndividual } from "./modules/goodness-individual";
import { badnessIndividual } from "./modules/badness-individual";
import { classrooms } from "./modules/classrooms";
import { teachers } from "./modules/teachers";
import { permissions } from "./modules/permissions";
import { academicCalendar } from "./modules/academic-calendar";
import { academicYears } from "./modules/academic-years";
import { attendanceSummary } from "./modules/attendance-summary";
import { students } from "./modules/students";
import { statics } from "./modules/statics";
import { systemSettings } from "./modules/system-settings";
import { privacy, privacyPublic } from "./modules/privacy";

/** route ทั้งหมดใต้ /api แยกจาก index.ts เพื่อให้เทสต์เรียกของจริงได้โดยไม่เปิด server */
export const api = new Elysia()
  .group("/api", (app) =>
  app
    .get("/health", () => ({ status: "ok" }))
    .use(accessPolicy)
    .use(activityLog)
    .use(auth)
    .use(privacyPublic)
    .use(systemSettings)
    .use(privacy)
    .use(users)
    .use(permissions)
    .use(accounts)
    .use(levels)
    .use(departments)
    .use(programs)
    .use(auditLog)
    .use(visits)
    .use(statistics)
    .use(classrooms)
    .use(teachers)
    .use(students)
    .use(reportCheckIn)
    .use(attendanceSummary)
    .use(academicYears)
    .use(academicCalendar)
    .use(activityCheckIn)
    .use(goodnessIndividual)
    .use(badnessIndividual)
    .use(statics)
    .use(notifications)
    .use(attendanceTasks)
  );
