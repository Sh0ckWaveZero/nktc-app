import { Elysia } from "elysia";
import { authGuard, requireUser } from "@/middleware/auth";
import { createRateLimiter } from "@/middleware/rate-limiter";
import { CalendarModel } from "./model";
import { AcademicCalendarService } from "./service";

const importLimiter = createRateLimiter({ max: 20, windowMs: 5 * 60_000, keyPrefix: "calendar-import" });
const limitImports = (username: string) =>
  importLimiter.checkOrThrow(username, "นำเข้าไฟล์บ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่");

export const academicCalendar = new Elysia({ prefix: "/academic-calendar" })
  .use(authGuard)
  .guard(
    {
      detail: {
        tags: ["Academic Calendar"],
        security: [{ BearerAuth: [] }],
      },
    },
    (app) => app
      .get("/settings", async () => ({ settings: await AcademicCalendarService.getSettings() }))
      .get(
        "/settings/:year",
        async ({ params }) => ({ settings: await AcademicCalendarService.getSettingsForYear(Number(params.year)) }),
        { params: CalendarModel.yearParams },
      )
      .put(
        "/settings",
        ({ body, user }) => AcademicCalendarService.saveSettings(body, requireUser(user).username),
        { body: CalendarModel.settings },
      )
      .get(
        "/events",
        ({ query }) => AcademicCalendarService.getEvents(query),
        { query: CalendarModel.eventQuery },
      )
      .post(
        "/events",
        async ({ body, user, set }) => {
          const event = await AcademicCalendarService.createEvent(body, requireUser(user).username);
          set.status = 201;
          return event;
        },
        { body: CalendarModel.event },
      )
      .post(
        "/events/import/preview",
        ({ body, user }) => {
          limitImports(requireUser(user).username);
          return AcademicCalendarService.previewImport(body.file);
        },
        { body: CalendarModel.importFile },
      )
      .post(
        "/events/import",
        ({ body, user }) => {
          const { username } = requireUser(user);
          limitImports(username);
          return AcademicCalendarService.importEvents(body.file, username);
        },
        { body: CalendarModel.importFile },
      )
      .put(
        "/events/:id",
        ({ params, body, user }) => AcademicCalendarService.updateEvent(params.id, body, requireUser(user).username),
        { body: CalendarModel.event },
      )
      .delete("/events/:id", ({ params }) => AcademicCalendarService.deleteEvent(params.id)),
  );
