import { Elysia, t } from "elysia";
import { GoodnessService } from "./service";
import { GoodnessModel } from "./model";
import { authGuard } from "@/middleware/auth";
import { ForbiddenError } from "@/libs/errors";

export const goodnessIndividual = new Elysia({ prefix: "/goodness-individual" })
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

					return GoodnessService.resetAllRecords((user as any).username);
				},
				{
					detail: {
						summary: "Reset all goodness records",
					},
				},
			)
			.get(
				"/:studentId",
				async ({ params: { studentId }, query }) => {
					const skip = Number(query.skip ?? 0);
					const take = Number(query.take ?? 20);
					return GoodnessService.getByStudent(studentId, skip, take);
				},
				{
					query: GoodnessModel.queryBody,
					detail: {
						summary: "Get goodness records by student",
					},
				},
			)
			.post(
				"/",
				async ({ body, set, user }) => {
					const record = await GoodnessService.create({ ...body, createdBy: user?.id });
					set.status = 201;
					return record;
				},
				{
					body: GoodnessModel.goodnessBody,
					detail: {
						summary: "Create a goodness record",
					},
				},
			)
			.post(
				"/group",
				async ({ body, set, user }) => {
					const records = (body as any[]).map((record) => ({ ...record, createdBy: user?.id }));
					const created = await GoodnessService.createMany(records);
					set.status = 201;
					return created;
				},
				{
					body: t.Array(GoodnessModel.goodnessBody),
					detail: {
						summary: "Create multiple goodness records",
					},
				},
			)
			.post(
				"/search",
				async ({ body }) => {
					const { classroomId, studentId, fullName, startDate, endDate, skip, take } = body;
					return GoodnessService.search({
						classroomId,
						studentId,
						fullName,
						startDate,
						endDate,
						skip: skip ?? 0,
						take: take ?? 50,
					});
				},
				{
					body: GoodnessModel.searchBody,
					detail: {
						summary: "Search goodness records",
						description: "Search goodness records by classroom, student full name, or date range",
					},
				},
			)
			.post(
				"/summary",
				async ({ body }) => {
					const { classroomId, startDate, endDate, skip, take } = body;
					return GoodnessService.summary({ classroomId, startDate, endDate, skip, take });
				},
				{
					body: GoodnessModel.summaryBody,
					detail: {
						summary: "Get goodness summary",
						description: "Rank students by total goodness score, paginated per student with skip/take",
					},
				},
			)
			.delete("/:id", async ({ params: { id }, set }) => {
				await GoodnessService.delete(id);
				set.status = 204;
				return null;
			}, {
				detail: {
					summary: "Delete a goodness record",
				},
			}),
	);
