import * as crypto from "crypto";
import { storage } from "@/libs/storage";
import { BadRequestError } from "@/libs/errors";

const DATA_URL = /^data:([a-z]+\/[a-z0-9.+-]+);base64,(.*)$/is;

const EXTENSIONS: Record<string, string> = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/jpg": "jpg",
	"image/webp": "webp",
	"image/gif": "gif",
};

/**
 * Records used to store photos inline as base64 data URLs, which bloats the
 * DB and every list response. Upload such a value to storage and return its
 * /statics URL; any other value (an existing URL, empty) is returned as is.
 */
export async function persistInlineImage<T extends string | null | undefined>(
	image: T,
	folder: string,
): Promise<T | string> {
	if (!image) return image;

	const match = DATA_URL.exec(image);
	if (!match) return image;

	const mimeType = match[1].toLowerCase();
	const extension = EXTENSIONS[mimeType];
	if (!extension) {
		throw new BadRequestError(`Unsupported image type: ${mimeType}`);
	}

	const buffer = Buffer.from(match[2], "base64");
	if (buffer.length === 0) {
		throw new BadRequestError("Image data is empty");
	}

	const hash = crypto.createHash("md5").update(buffer).digest("hex");
	const key = `${folder}/images/${hash}.${extension}`;
	await storage.uploadBuffer(buffer, key, mimeType);
	return storage.getFileUrl(key);
}
