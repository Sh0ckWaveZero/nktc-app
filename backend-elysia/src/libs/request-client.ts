import { extractIp } from "@/middleware/rate-limiter";

/** อุปกรณ์และที่อยู่ของผู้ส่งคำขอ สำหรับประวัติที่บริการบันทึกเองใน transaction */
export interface RequestClient {
	ipAddr: string;
	browser: string | null;
}

export const getRequestClient = (headers: Record<string, string | undefined>): RequestClient => ({
	ipAddr: extractIp(headers),
	browser: headers["user-agent"] ?? null,
});
