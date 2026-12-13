import { Elysia } from "elysia";
import { StaticsService } from "./service";
import { authGuard } from "@/middleware/auth";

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
		app.get("/*", async ({ params, set }) => {
			const segments = params["*"].split("/");
			const isDownload = segments.length > 2 && segments[segments.length - 1] === DOWNLOAD_SUFFIX;
			if (isDownload) segments.pop();

			const filename = segments[segments.length - 1];
			const buffer = await StaticsService.getFile(...segments);
			set.headers["Content-Type"] = StaticsService.getContentType(filename);
			set.headers["Content-Disposition"] = `${isDownload ? "attachment" : "inline"}; filename="${filename}"`;
			return buffer;
		}, {
			detail: {
				summary: "View a static file, or download it with a trailing /download",
			},
		}),
	);
