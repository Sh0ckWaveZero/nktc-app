import { Elysia } from "elysia";
import { authGuard, requireUser } from "@/middleware/auth";
import { CalendarModel } from "./model";
import { AcademicCalendarService } from "./service";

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
      .put(
        "/events/:id",
        ({ params, body, user }) => AcademicCalendarService.updateEvent(params.id, body, requireUser(user).username),
        { body: CalendarModel.event },
      )
      .delete("/events/:id", ({ params }) => AcademicCalendarService.deleteEvent(params.id)),
  );
