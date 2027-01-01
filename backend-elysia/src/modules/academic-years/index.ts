import { getRequestClient } from "@/libs/request-client";
import { Elysia, t } from "elysia";
import { authGuard, requireUser } from "@/middleware/auth";
import { CalendarModel } from "../academic-calendar/model";
import { AcademicYearsService } from "./service";

export const academicYears = new Elysia({ prefix: "/academic-years" })
  .use(authGuard)
  .get("/context", () => AcademicYearsService.getContext())
  .get("/", () => AcademicYearsService.getManagement())
  .post("/", ({ body, user, set }) => {
    set.status = 201;
    return AcademicYearsService.create(body, requireUser(user).username);
  }, { body: CalendarModel.settings })
  .post("/:year/activate", ({ params, body, user, headers }) =>
    AcademicYearsService.activate(params.year, body.expectedVersion, requireUser(user).username, getRequestClient(headers)), {
    params: t.Object({ year: t.Numeric({ minimum: 544, maximum: 9999, multipleOf: 1 }) }),
    body: t.Object({ expectedVersion: t.Integer({ minimum: 1 }) }, { additionalProperties: false }),
  });
