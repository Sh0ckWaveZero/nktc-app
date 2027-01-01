import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";
import { prisma } from "@/libs/prisma";
import { ForbiddenError, UnauthorizedError } from "@/libs/errors";

export type JwtPayload = { id: string; sub: string; username: string; roles: string };

/** ให้ผ่านเฉพาะเจ้าของข้อมูล ผู้ดูแลระบบก็ดูของคนอื่นไม่ได้ */
export const requireSelf = (user: JwtPayload | null, username: string): JwtPayload => {
  if (!user) throw new UnauthorizedError();
  if (user.username !== username) throw new ForbiddenError();
  return user;
};

export const requireUser = (user: JwtPayload | null): JwtPayload => {
  if (!user) throw new UnauthorizedError();
  return user;
};

export const requireAdmin = (user: JwtPayload | null): JwtPayload => {
  if (!user) throw new UnauthorizedError();
  if (user.roles !== "Admin") throw new ForbiddenError();
  return user;
};

type CacheEntry = { user: JwtPayload; expiresAt: number };
const userCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60_000;

/** ล้างแคชสิทธิ์ผู้ใช้ทันทีหลังระงับบัญชี เปลี่ยนบทบาท หรือรีเซ็ตข้อมูลยืนยันตัวตน */
export const invalidateAuthUserCache = (userId: string): void => {
  userCache.delete(userId);
};

const _jwtSecret = process.env.JWT_SECRET;
if (!_jwtSecret) throw new Error("JWT_SECRET environment variable is required");

export const authGuard = new Elysia({ name: "auth-guard" })
  .use(jwt({ name: "jwt", secret: _jwtSecret }))
  .derive({ as: "global" }, async ({ headers, jwt }) => {
    const authHeader = headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return { user: null };
    }
    const token = authHeader.slice(7);
    const payload = await jwt.verify(token);
    if (!payload) {
      return { user: null };
    }

    const sub = (payload.sub || payload.id) as string;
    const cached = userCache.get(sub);
    if (cached && cached.expiresAt > Date.now()) {
      return { user: cached.user };
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: sub },
      select: { id: true, username: true, role: true, status: true, lockedAt: true, mustChangePassword: true },
    });

    const normalizedStatus = dbUser?.status?.trim().toLowerCase();

    if (!dbUser || dbUser.lockedAt || (normalizedStatus && normalizedStatus !== "active")) {
      userCache.delete(sub);
      return { user: null };
    }

    if (dbUser.mustChangePassword) {
      throw new ForbiddenError("กรุณาเปลี่ยนรหัสผ่านก่อนใช้งานระบบ", "PASSWORD_CHANGE_REQUIRED");
    }
    const user: JwtPayload = { id: dbUser.id, sub: dbUser.id, username: dbUser.username, roles: dbUser.role as string };
    userCache.set(sub, { user, expiresAt: Date.now() + CACHE_TTL_MS });
    return { user };
  })
  .onBeforeHandle({ as: "global" }, ({ user }) => {
    if (!user) throw new UnauthorizedError();
  });
