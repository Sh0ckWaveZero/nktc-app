import { Elysia } from "elysia";
import { isProtectedStaticObject, StaticsService } from "./service";
import { authGuard, requireUser } from "@/middleware/auth";
import { extractAuditClient, writeAuditLogBestEffort } from "@/libs/audit-log";

const DOWNLOAD_SUFFIX = "download";

export const statics = new Elysia({ prefix: "/statics" })
	.use(authGuard)
	.guard({
		detail: {
			tags: ["Statics"],
			security: [{ BearerAuth: [] }],
		},
	}, (app) =>
		// One wildcard route serves any depth (e.g. goodness-individual/images/<hash>.webp).
		// A trailing "/download" segment serves the file as an attachment.
		app.get("/*", async ({ params, set, user, headers }) => {
			const segments = params["*"].split("/");
			const isDownload = segments.length > 2 && segments[segments.length - 1] === DOWNLOAD_SUFFIX;
			if (isDownload) segments.pop();

			const filename = segments[segments.length - 1];
			const currentUser = requireUser(user);
			const objectName = StaticsService.toObjectName(segments);
			await StaticsService.assertCanAccess(currentUser, objectName);
			const buffer = await StaticsService.getFile(...segments);
			if (isProtectedStaticObject(objectName)) {
				await writeAuditLogBestEffort({
					action: isDownload ? "DOWNLOAD_STATIC_FILE" : "VIEW_STATIC_FILE",
					model: "StaticObject",
					recordId: objectName,
					detail: `${isDownload ? "ดาวน์โหลด" : "เปิดดู"}ไฟล์หลักฐาน (${objectName.split("/")[0]})`,
					createdBy: currentUser.username,
					...extractAuditClient(headers),
				});
			}
			set.headers["Content-Type"] = StaticsService.getContentType(filename);
			set.headers["Content-Disposition"] = `${isDownload ? "attachment" : "inline"}; filename="${filename}"`;
			return buffer;
		}, {
			detail: {
				summary: "View a static file, or download it with a trailing /download",
			},
		}),
	);
