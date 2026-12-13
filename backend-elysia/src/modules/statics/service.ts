import { storage } from "@/libs/storage";
import { BadRequestError, NotFoundError } from "@/libs/errors";

const contentTypes: Record<string, string> = {
	webp: "image/webp",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	png: "image/png",
	gif: "image/gif",
	pdf: "application/pdf",
	xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	xls: "application/vnd.ms-excel",
};

const SAFE_SEGMENT = /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/;

export abstract class StaticsService {
	/** Joins path segments into an object key, rejecting traversal and unsafe characters. */
	static toObjectName(segments: string[]): string {
		if (segments.length === 0 || segments.some((s) => !SAFE_SEGMENT.test(s) || s.includes(".."))) {
			throw new BadRequestError("Invalid file path");
		}
		return segments.join("/");
	}

	static async getFile(...segments: string[]) {
		const objectName = StaticsService.toObjectName(segments);
		try {
			return await storage.getFile(objectName);
		} catch {
			throw new NotFoundError(`File not found: ${segments[segments.length - 1]}`);
		}
	}

	static getContentType(filename: string): string {
		const ext = filename.split(".").pop()?.toLowerCase();
		return contentTypes[ext || ""] || "application/octet-stream";
	}
}
