import { getRequestClient } from "@/libs/request-client";
import { BadRequestError } from "@/libs/errors";
import { Elysia, t } from "elysia";
import { authGuard, requireUser } from "@/middleware/auth";
import { AttendanceResetModel } from "@/modules/attendance-reset/model";
import { AttendanceResetService } from "@/modules/attendance-reset/service";

import { AttendanceTasks } from "../attendance-tasks/service";
import { notifySaved } from "../notifications/service";
import { ReportCheckInModel } from "./model";
import { ReportCheckInService } from "./service";

export const reportCheckIn = new Elysia({ prefix: "/reportCheckIn" })
	.use(authGuard)
	.guard({
		detail: {
			tags: ["Attendance"],
			security: [{ BearerAuth: [] }],
		},
	}, (app) =>
		app
			.get("/room-entries", async ({ user, query, set }) => {
				const { startDate, endDate, classroomId, status, activityType } = query;
				const span = Date.parse(endDate) - Date.parse(startDate);
				if (!Number.isFinite(span) || span < 0 || span > 30 * 86400000) throw new BadRequestError("Invalid report period");
				set.headers["cache-control"] = "private, no-store";
				return ReportCheckInService.getRoomEntries(classroomId, startDate, endDate, status, activityType);
			}, {
				query: t.Object({
					classroomId: t.String({ minLength: 1 }),
					startDate: t.String({ format: "date" }),
					endDate: t.String({ format: "date" }),
					status: t.Union([t.Literal("present"), t.Literal("absent"), t.Literal("leave"), t.Literal("late"), t.Literal("internship")]),
					activityType: t.Optional(t.Union([t.Literal("CLUB"), t.Literal("AST"), t.Literal("SCOUT")])),
				}),
			})
			.delete(
				"/reset-term",
				({ user, body, headers }) =>
					AttendanceResetService.resetTerm(body, requireUser(user).username, getRequestClient(headers)),
				{
					body: AttendanceResetModel.flagpole,
					detail: { summary: "Reset flagpole check-in records for a configured academic term" },
				},
			)
			.post(
				"/",
				async ({ body, set, user }) => {
					const record = await AttendanceTasks.record(requireUser(user), body);
					void notifySaved(record).catch(() => console.error("Check-in notification failed"));
					set.status = 201;
					return record;
				},
				{
					body: ReportCheckInModel.checkInBody,
					detail: {
						summary: "Create check-in record",
					},
				},
			)
			.get("/teacher/:teacherId/classroom/:classroomId", async ({ params: { teacherId, classroomId }, query }) => {
				return ReportCheckInService.getByTeacherAndClassroom(teacherId, classroomId, query.date);
			}, {
				query: ReportCheckInModel.teacherClassroomQuery,
				detail: {
					summary: "Get check-in by teacher and classroom (filter by ?date=YYYY-MM-DD)",
				},
			})
			.get(
				"/teacher/:teacherId/classroom/:classroomId/start-date/:date/daily-report",
				async ({ params: { teacherId, classroomId, date } }) => {
					return ReportCheckInService.getByDate(teacherId, classroomId, date);
				},
				{
					detail: {
						summary: "Get daily report by date",
					},
				},
			)
			.get(
				"/start-date/:startDate/end-date/:endDate/admin-daily-report",
				async ({ params: { startDate, endDate } }) => {
					return ReportCheckInService.getByDateRange(startDate, endDate);
				},
				{
					detail: {
						summary: "Get admin daily report for date range",
					},
				},
			)
			.get(
				"/teacher/:teacherId/classroom/:classroomId/summary-report",
				async ({ params: { teacherId, classroomId } }) => {
					return ReportCheckInService.getSummary(teacherId, classroomId);
				},
				{
					detail: {
						summary: "Get check-in summary",
					},
				},
			)
			.patch(
				"/:id/daily-report",
				async ({ params: { id }, body, user }) => {
					return ReportCheckInService.update(id, body, requireUser(user).id);
				},
				{
					body: ReportCheckInModel.updateBody,
					detail: {
						summary: "Update daily check-in report",
					},
				},
			)
			.get(
				"/student/:studentId/classroom/:classroomId/start-date/:start/end-date/:end/weekly-report",
				async ({ params: { studentId, classroomId, start, end } }) => {
					return ReportCheckInService.getStudentWeekly(studentId, classroomId, start, end);
				},
				{
					detail: {
						summary: "Get weekly report for a student",
					},
				},
			)
			.delete("/:id", async ({ params: { id }, set }) => {
				await ReportCheckInService.delete(id);
				set.status = 200;
				return { success: true, message: "Deleted successfully" };
			}, {
				detail: {
					summary: "Delete check-in record",
				},
			}),
	);
