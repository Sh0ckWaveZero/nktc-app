import { Elysia } from "elysia";
import { SystemSettingsService } from "./service";
import { authGuard } from "@/middleware/auth";
import { ForbiddenError } from "@/libs/errors";

export const systemSettings = new Elysia({ prefix: "/system-settings" })
  .get("/branding", async () => ({ success: true, data: await SystemSettingsService.getBranding() }), {
    detail: { tags: ["System-Settings"], summary: "Get public branding settings" },
  })
  .use(authGuard)
  .guard({
    detail: {
      tags: ["System-Settings"],
      security: [{ BearerAuth: [] }],
    },
  }, (app) =>
    app.get("/", async () => {
      const data = await SystemSettingsService.getSettings();
      return { success: true, data };
    }, {
      detail: {
        tags: ["System-Settings"],
        summary: "Get system and institution settings",
      },
    })
      .put("/", async ({ body, user }) => {
      if (user?.roles !== "Admin") throw new ForbiddenError();
      const data = await SystemSettingsService.updateSettings(body as any, user?.id);
      return { success: true, message: "อัปเดตการตั้งค่าระบบเรียบร้อยแล้ว", data };
    }, {
      detail: {
        summary: "Update system settings (Admin only)",
      },
    })
      .put("/branding", async ({ body, user }) => {
        if (user?.roles !== "Admin") throw new ForbiddenError();
        const data = await SystemSettingsService.updateBranding(body, user.id);
        return { success: true, message: "บันทึกอัตลักษณ์ระบบเรียบร้อยแล้ว", data: data.branding };
      }, { detail: { summary: "Publish system branding (Admin only)" } })
  );
