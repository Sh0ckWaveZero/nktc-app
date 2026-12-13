/**
 * Move base64 data-URL images out of goodness/badness records into storage.
 *
 * Self-contained (Bun built-ins only) so it can run inside the production
 * backend container, which ships only the compiled dist:
 *
 *   docker cp backend-elysia/scripts/migrate-inline-images.ts deploy-backend-1:/tmp/
 *   docker exec deploy-backend-1 bun /tmp/migrate-inline-images.ts           # dry run
 *   docker exec deploy-backend-1 bun /tmp/migrate-inline-images.ts --apply   # write
 *
 * Uses the same env as the app: DATABASE_URL and MINIO_* (or STORAGE_*).
 * Each row is uploaded, verified in storage, then updated to its /statics URL.
 * Re-running is safe: migrated rows no longer match, and keys are content hashes.
 */
import { S3Client, SQL } from "bun";
import { createHash } from "crypto";

const apply = process.argv.includes("--apply");

const TABLES = [
	{ table: "goodnessIndividual", folder: "goodness-individual" },
	{ table: "badnessIndividual", folder: "badness-individual" },
] as const;

const EXTENSIONS: Record<string, string> = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/jpg": "jpg",
	"image/webp": "webp",
	"image/gif": "gif",
};

const DATA_URL = /^data:([a-z]+\/[a-z0-9.+-]+);base64,(.*)$/is;

const env = process.env;
const databaseUrl = env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set");

// Prisma's ?schema= parameter is not a libpq option.
const db = new SQL(databaseUrl.split("?")[0]);

const host = env.MINIO_ENDPOINT || env.STORAGE_ENDPOINT || "localhost";
const port = env.MINIO_PORT || env.STORAGE_PORT || "9000";
const useSSL = (env.MINIO_USE_SSL || env.STORAGE_USE_SSL) === "true";
const storage = new S3Client({
	endpoint: `${useSSL ? "https" : "http"}://${host}:${port}`,
	region: env.MINIO_REGION || env.STORAGE_REGION || "us-east-1",
	bucket: env.MINIO_BUCKET_NAME || env.STORAGE_BUCKET || env.MINIO_BUCKET || "nktc-uploads",
	accessKeyId: env.MINIO_ACCESS_KEY || env.MINIO_ROOT_USER || env.STORAGE_ACCESS_KEY,
	secretAccessKey: env.MINIO_SECRET_KEY || env.MINIO_ROOT_PASSWORD || env.STORAGE_SECRET_KEY,
});

let failed = 0;

for (const { table, folder } of TABLES) {
	const rows: { id: string; image: string }[] = await db.unsafe(
		`SELECT id, image FROM "${table}" WHERE image LIKE 'data:image/%'`,
	);
	let bytes = 0;
	let migrated = 0;

	for (const { id, image } of rows) {
		const match = DATA_URL.exec(image);
		const mimeType = match?.[1].toLowerCase() ?? "";
		const extension = EXTENSIONS[mimeType];
		const buffer = match ? Buffer.from(match[2], "base64") : Buffer.alloc(0);

		if (!extension || buffer.length === 0) {
			console.warn(`skip ${table} ${id}: unsupported or empty image (${mimeType || "unparsed"})`);
			failed++;
			continue;
		}

		bytes += buffer.length;
		const key = `${folder}/images/${createHash("md5").update(buffer).digest("hex")}.${extension}`;
		if (!apply) continue;

		try {
			await storage.write(key, buffer, { type: mimeType });
			const stored = await storage.file(key).stat();
			if (stored.size !== buffer.length) {
				throw new Error(`stored size ${stored.size} != ${buffer.length}`);
			}
			await db.unsafe(`UPDATE "${table}" SET image = $1 WHERE id = $2`, [`/statics/${key}`, id]);
			migrated++;
		} catch (error) {
			console.error(`fail ${table} ${id}: ${error instanceof Error ? error.message : String(error)}`);
			failed++;
		}
	}

	const size = `${(bytes / 1024 / 1024).toFixed(1)} MB decoded`;
	console.log(
		apply
			? `${table}: migrated ${migrated}/${rows.length} (${size})`
			: `${table}: ${rows.length} inline images would move to ${folder}/images/ (${size})`,
	);
}

if (!apply) console.log("Dry run only. Re-run with --apply to upload and update rows.");
await db.close();
process.exit(failed > 0 ? 1 : 0);
