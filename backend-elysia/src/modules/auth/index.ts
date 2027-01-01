import { Elysia, t } from "elysia";
import { jwt } from "@elysiajs/jwt";
import { AuthService } from "./service";
import { AuthModel } from "./model";
import { appearanceBody } from "./appearance";
import { prisma } from "@/libs/prisma";
import { UnauthorizedError, ForbiddenError } from "@/libs/errors";
import {
  loginRateLimiter,
  refreshRateLimiter,
  registerRateLimiter,
  extractIp,
} from "@/middleware/rate-limiter";
import { createLogger } from "@/infrastructure/logging";
import { auth as betterAuthServer, passkeyRpId } from "@/libs/better-auth";

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) throw new Error("JWT_SECRET environment variable is required");

const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
if (!jwtRefreshSecret)
  throw new Error("JWT_REFRESH_SECRET environment variable is required");

const isRegistrationAllowed = (): boolean =>
  process.env.ALLOW_REGISTRATION?.trim().toLowerCase() === "true";

const isRegistrationExplicitlyDisabled = (): boolean =>
  process.env.ALLOW_REGISTRATION?.trim().toLowerCase() === "false";

const log = createLogger();

interface TokenSigner {
  sign: (payload: {
    sub: string;
    username: string;
    roles?: string;
  }) => Promise<string>;
}

const issueLegacyTokens = async (
  identity: { userId: string; username: string; roles: string },
  jwt: TokenSigner,
  refreshJwt: TokenSigner
) => {
  const token = await jwt.sign({
    sub: identity.userId,
    username: identity.username,
    roles: identity.roles,
  });
  const refreshToken = await refreshJwt.sign({
    sub: identity.userId,
    username: identity.username,
  });
  const hashedRefreshToken = await AuthService.hashToken(refreshToken);

  await prisma.user.update({
    where: { id: identity.userId },
    data: { refreshToken: hashedRefreshToken },
  });

  return { token, refreshToken };
};

const writeLoginAudit = async (
  identity: { userId: string; username: string },
  headers: Record<string, string | undefined>
): Promise<void> => {
  try {
    await prisma.auditLog.create({
      data: {
        action: "Login",
        model: "User",
        recordId: identity.userId,
        detail: `User ${identity.username} logged in`,
        ipAddr: extractIp(headers),
        browser: headers["user-agent"] ?? null,
        createdBy: identity.username,
      },
    });
  } catch (error) {
    log.warn("[auth] failed to write login audit log", {
      userId: identity.userId,
      username: identity.username,
      error,
    });
  }
};

/** บันทึกเฉพาะชื่อผู้ใช้ที่มีจริง เพราะบางคนพิมพ์รหัสผ่านลงในช่องชื่อผู้ใช้ */
const writeFailedLoginAudit = async (
  username: string,
  headers: Record<string, string | undefined>
): Promise<void> => {
  try {
    const user = await prisma.user.findFirst({ where: { username }, select: { id: true, username: true } });
    if (!user) return;
    await prisma.auditLog.create({
      data: {
        action: "LoginFailed",
        model: "User",
        recordId: user.id,
        ipAddr: extractIp(headers),
        browser: headers["user-agent"] ?? null,
        createdBy: user.username,
      },
    });
  } catch (error) {
    log.warn("[auth] failed to write failed-login audit log", { error });
  }
};

const recordFailedLogin = async <T>(
  attempt: Promise<T>,
  username: string,
  headers: Record<string, string | undefined>
): Promise<T> => {
  try {
    return await attempt;
  } catch (error) {
    if (error instanceof UnauthorizedError) await writeFailedLoginAudit(username, headers);
    throw error;
  }
};

const requireAppearanceAccess = async (userId: string): Promise<void> => {
  const account = await prisma.user.findUnique({ where: { id: userId }, select: { mustChangePassword: true } });
  if (!account) throw new UnauthorizedError();
  if (account.mustChangePassword) {
    throw new ForbiddenError("กรุณาเปลี่ยนรหัสผ่านก่อนใช้งานระบบ", "PASSWORD_CHANGE_REQUIRED");
  }
};

export const auth = new Elysia({ prefix: "/auth" })
  .use(
    jwt({
      name: "jwt",
      secret: jwtSecret,
    })
  )
  .use(
    jwt({
      name: "refreshJwt",
      secret: jwtRefreshSecret,
      exp: "7d",
    })
  )
  .guard({ detail: { tags: ["Auth"] } }, (app) =>
    app
      .get(
        "/passkey-config",
        () => ({ rpId: passkeyRpId }),
        {
          detail: {
            summary: "Get public Passkey relying party ID",
          },
        }
      )
      .post(
        "/prepare-better-auth",
        async ({ body, headers }) => {
          loginRateLimiter.checkOrThrow(
            extractIp(headers),
            "Too many login attempts"
          );
          const user = await recordFailedLogin(
            AuthService.prepareBetterAuthLogin(body),
            body.username,
            headers
          );
          return { success: true, data: user };
        },
        {
          body: AuthModel.login,
          detail: {
            summary: "Prepare an existing account for Better Auth",
            description:
              "Verify legacy credentials and synchronize the Better Auth credential account",
          },
        }
      )
      .post(
        "/token-exchange",
        async ({ request, jwt, refreshJwt, headers }) => {
          const session = await betterAuthServer.api.getSession({
            headers: request.headers,
          });
          if (!session) {
            throw new UnauthorizedError("Better Auth session is required");
          }

          const user = await AuthService.getUser(session.user.id);
          await AuthService.assertAccountCanLogin(user);

          const identity = {
            userId: user.id,
            username: user.username,
            roles: user.role,
          };
          const tokens = await issueLegacyTokens(identity, jwt, refreshJwt);
          await AuthService.recordSuccessfulLogin(identity.userId);
          await writeLoginAudit(identity, headers);

          return {
            success: true,
            message: "login successfully",
            data: user,
            ...tokens,
          };
        },
        {
          detail: {
            summary: "Exchange a Better Auth session for legacy JWT tokens",
          },
        }
      )
      .post(
        "/register",
        async ({ body, set, headers }) => {
          if (
            isRegistrationExplicitlyDisabled() ||
            (process.env.NODE_ENV === "production" && !isRegistrationAllowed())
          ) {
            throw new ForbiddenError(
              process.env.NODE_ENV === "production"
                ? "Registration is disabled in production"
                : "Registration is disabled"
            );
          }

          const regSecret = headers["x-registration-secret"];
          if (
            process.env.REGISTRATION_SECRET &&
            regSecret !== process.env.REGISTRATION_SECRET
          ) {
            throw new ForbiddenError("Invalid registration secret");
          }

          registerRateLimiter.checkOrThrow(
            extractIp(headers),
            "Too many registration attempts"
          );

          // สมัครเองได้เฉพาะครูและนักเรียน ไม่อย่างนั้นใครก็ตั้งตัวเองเป็นผู้ดูแลระบบได้
          if (body.role && !["Student", "Teacher"].includes(body.role)) {
            throw new ForbiddenError("This role cannot be registered");
          }

          const user = await AuthService.register(body);
          set.status = 201;
          return {
            success: true,
            message: "ACCOUNT_CREATE_SUCCESS",
            data: user,
          };
        },
        {
          body: AuthModel.register,
          detail: {
            summary: "Register a new account",
            description:
              "Create a new user account with student or teacher role",
          },
        }
      )
      .post(
        "/login",
        async ({ body, jwt, refreshJwt, headers }) => {
          const clientIp = extractIp(headers);

          loginRateLimiter.checkOrThrow(clientIp, "Too many login attempts");

          const result = await recordFailedLogin(AuthService.login(body), body.username, headers);
          if (await AuthService.isMfaEnabled(result.userId)) {
            throw new UnauthorizedError("MFA_REQUIRED");
          }

          const identity = {
            userId: result.userId,
            username: result.username,
            roles: result.roles,
          };

          const { token, refreshToken } = await issueLegacyTokens(
            identity,
            jwt,
            refreshJwt
          );
          await AuthService.recordSuccessfulLogin(identity.userId);
          await writeLoginAudit(result, headers);

          const { password: _, refreshToken: __, ...userWithoutPassword } = result.user;

          return {
            success: true,
            message: "login successfully",
            data: userWithoutPassword,
            token,
            refreshToken,
          };
        },
        {
          body: AuthModel.login,
          detail: {
            summary: "Login to account",
            description: "Authenticate user and return JWT tokens",
          },
        }
      )
      .post(
        "/refresh",
        async ({ body, jwt, refreshJwt, headers }) => {
          refreshRateLimiter.checkOrThrow(
            extractIp(headers),
            "Too many refresh attempts"
          );

          const { refreshToken } = body;

          const payload = await refreshJwt.verify(refreshToken);
          if (!payload) {
            throw new UnauthorizedError("Invalid refresh token");
          }

          const result = await AuthService.validateRefreshToken(
            payload.sub as string,
            refreshToken
          );

          const newToken = await jwt.sign({
            sub: result.userId,
            username: result.username,
            roles: result.roles,
          });

          const newRefreshToken = await refreshJwt.sign({
            sub: result.userId,
            username: result.username,
          });

          const hashedNewRefreshToken = await AuthService.hashToken(
            newRefreshToken
          );
          await prisma.user.update({
            where: { id: result.userId },
            data: { refreshToken: hashedNewRefreshToken },
          });

          return { token: newToken, refreshToken: newRefreshToken };
        },
        {
          body: AuthModel.refresh,
          detail: {
            summary: "Refresh JWT token",
            description:
              "Get a new access token using a valid refresh token. Returns a new refresh token (rotation).",
          },
        }
      )
      .derive(async ({ headers, jwt }) => {
        const auth = headers.authorization;
        if (!auth?.startsWith("Bearer ")) {
          return { user: null };
        }

        const token = auth.slice(7);
        const payload = await jwt.verify(token);
        if (!payload) {
          return { user: null };
        }

        return { user: payload };
      })
      .guard({ detail: { security: [{ BearerAuth: [] }] } }, (guarded) =>
        guarded
          .get("/me/appearance", async ({ user }) => {
            if (!user?.sub) throw new UnauthorizedError();
            const userId = String(user.sub);
            await requireAppearanceAccess(userId);
            const preference = await prisma.userPreference.findUnique({ where: { userId } });
            return { userId, appearance: preference?.appearance ?? null };
          })
          .put("/me/appearance", async ({ user, body }) => {
            if (!user?.sub) throw new UnauthorizedError();
            const userId = String(user.sub);
            if (body.userId !== userId) throw new ForbiddenError();
            await requireAppearanceAccess(userId);
            const { appearance } = body;
            return prisma.userPreference.upsert({
              where: { userId },
              create: { userId, appearance },
              update: { appearance },
              select: { userId: true, appearance: true },
            });
          }, { body: appearanceBody })
          .get(
            "/me",
            async ({ user }) => {
              if (!user) {
                throw new UnauthorizedError();
              }
              return AuthService.getUser(user.sub as string);
            },
            {
              detail: {
                summary: "Get current user profile",
              },
            }
          )
          .post(
            "/logout",
            async ({ user }) => {
              if (!user) {
                throw new UnauthorizedError();
              }
              await AuthService.logout(user.sub as string);
              return { success: true, message: "Logged out successfully" };
            },
            {
              detail: {
                summary: "Logout from account",
              },
            }
          )
          .put(
            "/update/password",
            async ({ body, user }) => {
              if (!user) {
                throw new UnauthorizedError();
              }
              await AuthService.updatePassword(user.sub as string, body);
              return { message: "password_update_success" };
            },
            {
              body: AuthModel.updatePassword,
              detail: {
                summary: "Update account password",
              },
            }
          )
      )
  );
