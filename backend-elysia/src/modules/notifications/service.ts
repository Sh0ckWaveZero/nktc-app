import * as webpush from "web-push";
import { getBangkokDatePart } from "@/libs/date";
import { unscopedPrisma as db } from "@/libs/prisma";

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
const vapidDetails = VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY && VAPID_SUBJECT
  ? { publicKey: VAPID_PUBLIC_KEY, privateKey: VAPID_PRIVATE_KEY, subject: VAPID_SUBJECT } : undefined;
export const publicKey = vapidDetails?.publicKey;

async function deliver(userId: string, event: string, message: string): Promise<void> {
  const inserted = await db.reminder.createMany({ data: [{ userId, event, message }], skipDuplicates: true });
  if (!inserted.count || !vapidDetails) return;
  const devices = await db.pushDevice.findMany({ where: { userId, user: { lockedAt: null, status: "active" } } });
  for (const { endpoint, p256dh, auth } of devices) {
    try {
      await webpush.sendNotification({ endpoint, keys: { p256dh, auth } }, JSON.stringify({ test: event.startsWith("test:") }),
        { vapidDetails, TTL: 900, timeout: 5000 });
    } catch (error) {
      if (error instanceof webpush.WebPushError && [404,410].includes(error.statusCode)) {
        await db.pushDevice.deleteMany({ where: { endpoint, userId } });
      } else console.warn("Web Push delivery failed");
    }
  }
}

/** ส่งข้อความทดสอบได้ครั้งเดียวต่อนาทีต่อบัญชี */
export async function testReminder(userId: string): Promise<void> {
  await deliver(userId, "test:" + Math.floor(Date.now()/60000), "ทดสอบการแจ้งเตือน NKTC");
}

/** ส่งผลบันทึกให้ครูที่ปรึกษาของห้องนั้นตลอด 24 ชั่วโมง */
export async function notifySaved(record: { classroomId: string; checkInDate: Date | null }): Promise<void> {
  if (!record.checkInDate) return;
  const date = getBangkokDatePart(record.checkInDate);
  const assignments = await db.teacherOnClassroom.findMany({
    where: { classroomId: record.classroomId, teacher: { user: { status: "active", lockedAt: null } } },
    select: { teacher: { select: { userId: true } }, classroom: { select: { name: true } } },
  });
  for (const { teacher, classroom } of assignments) {
    if (!teacher.userId) continue;
    await deliver(teacher.userId, "attendance:saved:" + record.classroomId + ":" + date,
      "บันทึกการเช็กชื่อเข้าแถวแล้ว " + (classroom.name || "") + " " + date);
  }
}
