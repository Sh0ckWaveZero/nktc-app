import { Elysia } from "elysia";
import { TeacherService } from "./service";
import { TeacherModel } from "./model";
import { authGuard } from "@/middleware/auth";
import { PermissionService } from "@/modules/permissions/service";

export const teachers = new Elysia({ prefix: "/teachers" })
  .use(authGuard)
  .guard(
    {
      detail: {
        tags: ["Teachers"],
        security: [{ BearerAuth: [] }],
      },
    },
    (app) =>
      app
        .get(
          "/",
          async ({ query }) => {
            return TeacherService.search(query);
          },
          {
            query: TeacherModel.searchQuery,
            detail: {
              summary: "Search teachers",
              description: "Search for teachers by name or property",
            },
          },
        )
        .get(
          "/stats",
          async ({ query }) => {
            return TeacherService.stats(query);
          },
          {
            query: TeacherModel.statsQuery,
            detail: {
              summary: "Count teachers that match a search term",
            },
          },
        )
        .get(
          "/download-template",
          ({ set }) => {
            const buffer = TeacherService.generateTemplate();
            set.headers["Content-Type"] =
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            set.headers["Content-Disposition"] =
              "attachment; filename=teacher_template.xlsx";
            return buffer;
          },
          {
            detail: {
              summary: "Download teacher upload template",
            },
          },
        )
        .delete(
          "/login-days",
          async ({ user }) => {
            return TeacherService.resetAllLoginDays({
              username: (user as any).username,
            });
          },
          {
            detail: {
              summary: "Restart login day counts for all teachers (login history is kept)",
            },
          },
        )
        .post(
          "/upload",
          async ({ body, user, set }) => {
            const { file } = body as TeacherModel["uploadBody"];
            return TeacherService.importFromXLSX(file, (user as any).sub);
          },
          {
            body: TeacherModel.uploadBody,
            detail: {
              summary: "Upload teacher batch via XLSX",
            },
          },
        )
        .post(
          "/",
          async ({ body, set }) => {
            const teacher = await TeacherService.create(body);
            set.status = 201;
            return teacher;
          },
          {
            body: TeacherModel.createBody,
            detail: {
              summary: "Create a new teacher",
            },
          },
        )
        .put(
          "/:id",
          async ({ params: { id }, body }) => {
            return TeacherService.update(id, body);
          },
          {
            body: TeacherModel.updateBody,
            detail: {
              summary: "Update a teacher info",
            },
          },
        )
        .delete(
          "/:id",
          async ({ params: { id }, set }) => {
            await TeacherService.delete(id);
            set.status = 204;
            return null;
          },
          {
            detail: {
              summary: "Delete a teacher",
            },
          },
        )
        .put(
          "/:id/profile",
          async ({ params: { id }, body, user }) => {
            // ทุกคนแก้โปรไฟล์ตัวเองได้ แต่เปลี่ยนสถานะบัญชีหรือห้องที่ปรึกษาได้เฉพาะคนที่มีสิทธิ์แก้ข้อมูลครู
            const canUpdateTeachers = await PermissionService.may(user?.roles ?? "", "teachers.update");
            if (canUpdateTeachers) {
              return TeacherService.updateProfile(id, body);
            }
            const { status: _status, ...teacher } = body.teacher;
            const { classrooms: _classrooms, ...rest } = body;
            return TeacherService.updateProfile(id, { ...rest, teacher });
          },
          {
            body: TeacherModel.updateBody,
            detail: {
              summary: "Update teacher profile detail",
            },
          },
        )
        .put(
          "/:id/classrooms",
          async ({ params: { id }, body }) => {
            const { classrooms } = body as { classrooms: string[] };
            return TeacherService.updateClassrooms(id, classrooms);
          },
          {
            body: TeacherModel.classroomsBody,
            detail: {
              summary: "Assign classrooms to teacher",
            },
          },
        )
        .get(
          "/:id/logins",
          async ({ params: { id }, query: { year } }) => {
            return TeacherService.getLoginHistory(id, year);
          },
          {
            query: TeacherModel.loginHistoryQuery,
            detail: {
              summary: "Get a teacher's logins and recorded actions per day, for one year or the last 365 days",
            },
          },
        )
        .get(
          "/:id/students",
          async ({ params: { id } }) => {
            return TeacherService.getStudents(id);
          },
          {
            detail: {
              summary: "Get students assigned to teacher",
            },
          },
        )
        .get(
          "/:id/classrooms-and-students",
          async ({ params: { id } }) => {
            return TeacherService.getClassroomsWithStudents(id);
          },
          {
            detail: {
              summary: "Get classrooms and students for teacher",
            },
          },
        ),
  );
