import { storage } from "@/libs/storage";
import { prisma } from "@/libs/prisma";
import { BadRequestError, ForbiddenError, NotFoundError } from "@/libs/errors";
import { PermissionService } from "@/modules/permissions/service";
import type { JwtPayload } from "@/middleware/auth";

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

type ProtectedResource = "goodness" | "badness" | "visits";

const PROTECTED_FOLDER_RESOURCE: Record<string, ProtectedResource> = {
	"goodness-individual": "goodness",
	"badness-individual": "badness",
	visits: "visits",
	visit: "visits",
	"visit-student": "visits",
};

export const isProtectedStaticObject = (objectName: string): boolean => {
	const folder = objectName.split("/")[0] ?? "";
	return folder in PROTECTED_FOLDER_RESOURCE;
};

interface OwnedStaticRecord {
	studentKey: string;
	createdBy: string | null;
	classroomId: string | null;
}

const findOwnedRecord = async (
	resource: ProtectedResource,
	objectName: string,
): Promise<OwnedStaticRecord | null> => {
	const candidates = [objectName, `/statics/${objectName}`];
	const select = { studentKey: true, createdBy: true, classroomId: true } as const;

	if (resource === "goodness") {
		return prisma.goodnessIndividual.findFirst({ where: { image: { in: candidates } }, select });
	}
	if (resource === "badness") {
		return prisma.badnessIndividual.findFirst({ where: { image: { in: candidates } }, select });
	}
	return prisma.visitStudent.findFirst({
		where: { OR: candidates.map((candidate) => ({ images: { has: candidate } })) },
		select,
	});
};

export abstract class StaticsService {
	/** Joins path segments into an object key, rejecting traversal and unsafe characters. */
	static toObjectName(segments: string[]): string {
		if (segments.length === 0 || segments.some((s) => !SAFE_SEGMENT.test(s) || s.includes(".."))) {
			throw new BadRequestError("Invalid file path");
		}
		return segments.join("/");
	}

	/** ตรวจสิทธิ์ก่อนเปิดไฟล์หลักฐานพฤติกรรมหรือรูปเยี่ยมบ้าน ป้องกันการเข้าถึงข้ามผู้ใช้/ห้องเรียน */
	static async assertCanAccess(user: JwtPayload, objectName: string): Promise<void> {
		if (user.roles === "Admin") return;

		const folder = objectName.split("/")[0] ?? "";
		const resource = PROTECTED_FOLDER_RESOURCE[folder];
		if (!resource) return;

		const permissions = await PermissionService.getFor(user.roles);
		if (!permissions[`${resource}.read`]) {
			throw new ForbiddenError();
		}
		if (permissions[`${resource}.all`]) return;

		const record = await findOwnedRecord(resource, objectName);
		if (!record) {
			throw new NotFoundError("File not found");
		}

		const userId = user.id ?? user.sub;
		if (user.roles === "Teacher") {
			if (record.createdBy && [userId, user.username].includes(record.createdBy)) return;
			if (record.classroomId) {
				const teacher = await prisma.teacher.findFirst({ where: { userId }, select: { id: true } });
				if (teacher) {
					const advises = await prisma.teacherOnClassroom.findFirst({
						where: { teacherId: teacher.id, classroomId: record.classroomId },
						select: { id: true },
					});
					if (advises) return;
				}
			}
			throw new ForbiddenError();
		}

		const ownStudent = await prisma.student.findFirst({ where: { userId }, select: { id: true } });
		if (ownStudent && ownStudent.id === record.studentKey) return;
		throw new ForbiddenError();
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
