import { Elysia, t } from "elysia";
import { BadRequestError } from "@/libs/errors";
import { unscopedPrisma as db } from "@/libs/prisma";
import { authGuard, requireUser } from "@/middleware/auth";
import { isPushEndpoint } from "./rules";
import { publicKey, testReminder } from "./service";

const endpoint = t.String({ maxLength: 2048 });
export const notifications = new Elysia({ prefix: "/notifications" })
  .use(authGuard)
  .get("/", async ({ user, set }) => {
    set.headers["cache-control"] = "private, no-store";
    const userId = requireUser(user).id;
    const items = await db.reminder.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 30,
      select: { id: true, message: true, event: true, createdAt: true, readAt: true } });
    const unread = await db.reminder.count({ where: { userId, readAt: null } });
    return { items, unread, publicKey };
  })
  .post("/read", ({ user, body }) => db.reminder.updateMany({
    where: { userId: requireUser(user).id, id: body.id, readAt: null }, data: { readAt: new Date() }
  }), { body: t.Object({ id: t.Optional(t.String()) }) })
  .post("/subscribe", async ({ user, body }) => {
    const userId = requireUser(user).id;
    if (!publicKey || !isPushEndpoint(body.endpoint)) throw new BadRequestError("Invalid subscription");
    await db.pushDevice.upsert({ where: { endpoint: body.endpoint }, create: { ...body, userId }, update: { ...body, userId } });
    return true;
  }, { body: t.Object({ endpoint, auth: t.String({ pattern: "^[A-Za-z0-9_-]{22}$" }), p256dh: t.String({ pattern: "^[A-Za-z0-9_-]{87}$" }) }) })
  .post("/unsubscribe", ({ user, body }) => db.pushDevice.deleteMany({
    where: { userId: requireUser(user).id, endpoint: body.endpoint }
  }), { body: t.Object({ endpoint }) })
  .post("/test", async ({ user }) => { await testReminder(requireUser(user).id); return true; });
