import { Elysia, t } from "elysia";
import { BadnessService } from "./service";
import { BadnessModel } from "./model";
import { authGuard } from "@/middleware/auth";
import { ForbiddenError } from "@/libs/errors";

export const badnessIndividual = new Elysia({ prefix: "/badness-individual" })
	.use(authGuard)
	.guard({
		detail: {
			tags: ["Behavior-Monitoring"],
			security: [{ BearerAuth: [] }],
		},
	}, (app) =>
		app
			.delete(
				"/reset-all",
				async ({ user }) => {
					if ((user as any)?.roles !== "Admin") {
						throw new ForbiddenError();
					}

					return BadnessService.resetAllRecords((user as any).username);
				},
				{
					detail: {
						summary: "Reset all badness records",
					},
				},
			)
			.get(
				"/:studentId",
				async ({ params: { studentId }, query }) => {
					const skip = Number(query.skip ?? 0);
					const take = Number(query.take ?? 20);
					return BadnessService.getByStudent(studentId, skip, take);
				},
				{
					query: BadnessModel.queryBody,
					detail: {
						summary: "Get badness records by student",
					},
				},
			)
			.post(
				"/",
				async ({ body, set, user }) => {
					const record = await BadnessService.create({ ...body, createdBy: user?.id });
					set.status = 201;
					return record;
				},
				{
					body: BadnessModel.badnessBody,
					detail: {
						summary: "Create a badness record",
					},
				},
			)
			.post(
				"/group",
				async ({ body, set, user }) => {
					const { students, image, badnessScore, badnessDetail, badDate } = body;
					const records = students.map((student) => ({
						studentId: student.studentId,
						studentKey: student.id,
						classroomId: student.classroom?.id,
						badnessScore: Number(badnessScore),
						badnessDetail,
						image: image || '',
						badDate,
						createdBy: user?.id,
						updatedBy: user?.id,
					}));
					const created = await BadnessService.createMany(records);
					set.status = 201;
					return created;
				},
				{
					body: BadnessModel.badnessGroupBody,
					detail: {
						summary: "Create multiple badness records",
					},
				},
			)
			.post(
				"/search",
				async ({ body }) => {
					const { classroomId, studentId, fullName, badDate, startDate, endDate, skip, take } = body as any;
					return BadnessService.search({
						fullName,
						badDate,
						classroomId,
						studentId,
						startDate,
						endDate,
						skip: skip ?? 0,
						take: take ?? 50,
					});
				},
				{
					body: t.Any(),
					detail: {
						summary: "Search badness records",
					},
				},
			)
			.post(
				"/summary",
				async ({ body }) => {
					const { classroomId, startDate, endDate } = body as any;
					return BadnessService.summary({ classroomId, startDate, endDate });
				},
				{
					body: t.Any(),
					detail: {
						summary: "Get badness summary",
					},
				},
			)
			.delete("/:id", async ({ params: { id }, set }) => {
				await BadnessService.delete(id);
				set.status = 204;
				return null;
			}, {
				detail: {
					summary: "Delete a badness record",
				},
			}),
	);