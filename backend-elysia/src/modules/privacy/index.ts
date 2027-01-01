import { Elysia } from "elysia";
import { authGuard, requireUser } from "@/middleware/auth";
import { extractIp } from "@/middleware/rate-limiter";
import { PrivacyModel } from "./model";
import { PrivacyService } from "./service";

const buildActor = (
  user: { id?: string; sub?: string; username: string; roles: string },
  headers: Record<string, string | undefined>,
) => ({
  userId: user.id ?? user.sub ?? "",
  username: user.username,
  role: user.roles,
  ipAddr: extractIp(headers),
  userAgent: headers["user-agent"] ?? null,
});

export const privacyPublic = new Elysia({ prefix: "/privacy" }).get(
  "/policy",
  async () => ({
    success: true,
    data: await PrivacyService.getPolicy(),
  }),
  {
    detail: {
      tags: ["Privacy"],
      summary: "Get public PDPA privacy notice metadata",
    },
  },
);

export const privacy = new Elysia({ prefix: "/privacy" })
  .use(authGuard)
  .guard(
    {
      detail: {
        tags: ["Privacy"],
        security: [{ BearerAuth: [] }],
      },
    },
    (app) =>
      app
        .get(
          "/consents",
          async ({ user }) => ({
            success: true,
            data: await PrivacyService.getMyConsents(requireUser(user).sub),
          }),
          {
            detail: { summary: "Get current user's PDPA consents" },
          },
        )
        .put(
          "/consents",
          async ({ body, user, headers }) => ({
            success: true,
            message: "บันทึกการตั้งค่าความยินยอมเรียบร้อยแล้ว",
            data: await PrivacyService.updateConsent(buildActor(requireUser(user), headers), body),
          }),
          {
            body: PrivacyModel.updateConsentBody,
            detail: { summary: "Grant or withdraw PDPA consent" },
          },
        )
        .get(
          "/my-data/export",
          async ({ user, headers, set }) => {
            const payload = await PrivacyService.exportMyData(buildActor(requireUser(user), headers));
            set.headers["Content-Type"] = "application/json; charset=utf-8";
            set.headers["Content-Disposition"] = `attachment; filename="my-personal-data-${new Date().toISOString().slice(0, 10)}.json"`;
            set.headers["Cache-Control"] = "no-store";
            return payload;
          },
          {
            detail: { summary: "Export current user's own personal data (PDPA portability/access)" },
          },
        )
        .get(
          "/requests/me",
          async ({ user }) => ({
            success: true,
            data: await PrivacyService.listMyRequests(requireUser(user).sub),
          }),
          {
            detail: { summary: "List current user's own DSAR requests" },
          },
        )
        .post(
          "/requests",
          async ({ body, user, headers, set }) => {
            const created = await PrivacyService.createRequest(buildActor(requireUser(user), headers), body);
            set.status = 201;
            return {
              success: true,
              message: "ยื่นคำขอใช้สิทธิเรียบร้อยแล้ว",
              data: created,
            };
          },
          {
            body: PrivacyModel.createRequestBody,
            detail: { summary: "Submit a DSAR request" },
          },
        )
        .get(
          "/requests",
          async ({ query }) => ({
            success: true,
            data: await PrivacyService.listAllRequests(query),
          }),
          {
            query: PrivacyModel.listRequestsQuery,
            detail: { summary: "List all DSAR requests (Admin only)" },
          },
        )
        .patch(
          "/requests/:id",
          async ({ params: { id }, body, user, headers }) => ({
            success: true,
            message: "อัปเดตสถานะคำขอเรียบร้อยแล้ว",
            data: await PrivacyService.updateRequestStatus(id, body, buildActor(requireUser(user), headers)),
          }),
          {
            body: PrivacyModel.updateRequestBody,
            detail: { summary: "Update DSAR request status (Admin only)" },
          },
        )
        .post(
          "/requests/:id/anonymize",
          async ({ params: { id }, user, headers }) => ({
            success: true,
            message: "ทำให้ข้อมูลไม่สามารถระบุตัวตนได้เรียบร้อยแล้ว",
            data: await PrivacyService.anonymizeUserForDsar(id, buildActor(requireUser(user), headers)),
          }),
          {
            detail: { summary: "Anonymize user data for an ERASURE DSAR request (Admin only)" },
          },
        ),
  );
