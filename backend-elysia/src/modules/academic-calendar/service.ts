import { prisma } from "@/libs/prisma";
import { AppError, BadRequestError } from "@/libs/errors";
import { getAcademicYearContext } from "@/libs/academic-year-context";
import { readSpreadsheet } from "@/libs/spreadsheet-file";
import type {
  AcademicCalendarEvent,
  AcademicCalendarYear,
  Prisma,
} from "../../../generated/client";
import type {
  CalendarEventInput,
  CalendarEventQuery,
  CalendarSettingsInput,
} from "./model";
import { getTimeProblem, parseCalendarEvents, type ParsedEventRow } from "./import";

const CURRENT_STATE_ID = "current";

const parseDate = (value: string, field: string): Date => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (
    value.startsWith("0000-") ||
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  ) {
    throw new BadRequestError("วันที่ไม่ถูกต้อง", field);
  }
  return parsed;
};

const requireText = (value: string, field: string): string => {
  const trimmed = value.trim();
  if (!trimmed) throw new BadRequestError("กรุณากรอกข้อมูล", field);
  return trimmed;
};

const serializeSettings = (year: AcademicCalendarYear) => ({
  academicYear: year.academicYear,
  selectedTerm: year.selectedTerm,
  term1Start: year.term1Start.toISOString().slice(0, 10),
  term2Start: year.term2Start.toISOString().slice(0, 10),
  term1Name: year.term1Name,
  term2Name: year.term2Name,
  startWeekOnMonday: year.startWeekOnMonday,
});

const serializeEvent = (event: AcademicCalendarEvent) => ({
  id: event.id,
  title: event.title,
  category: event.category,
  startDate: event.startDate.toISOString().slice(0, 10),
  endDate: event.endDate.toISOString().slice(0, 10),
  startTime: event.startTime,
  endTime: event.endTime,
  location: event.location,
  participants: event.participants,
  description: event.description,
});

const eventData = (input: CalendarEventInput) => {
  const startDate = parseDate(input.startDate, "startDate");
  const endDate = parseDate(input.endDate, "endDate");
  if (endDate < startDate) {
    throw new BadRequestError("วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น", "endDate");
  }
  const timeProblem = getTimeProblem(input);
  if (timeProblem) throw new BadRequestError(timeProblem, "endTime");
  return {
    title: requireText(input.title, "title"),
    category: input.category,
    startDate,
    endDate,
    startTime: input.startTime || null,
    endTime: input.endTime || null,
    location: input.location?.trim() || null,
    participants: input.participants?.trim() || null,
    description: input.description?.trim() || null,
  };
};

type ImportRow = ParsedEventRow & { status: "ready" | "duplicate" | "error" };

const eventKey = ({ title, category, startDate, endDate, startTime }: CalendarEventInput) =>
  JSON.stringify([title, category, startDate, endDate, startTime || null]);

/** แยกแถวที่อ่านไม่ผ่าน และที่ซ้ำกับปฏิทินหรือซ้ำกันเองในไฟล์ */
const checkImport = async (file: File): Promise<ImportRow[]> => {
  const rows = parseCalendarEvents(await readSpreadsheet(file));
  const events = rows.flatMap(({ event }) => event ?? []);
  const starts = events.map(({ startDate }) => startDate).sort();
  const existing = starts.length
    ? await AcademicCalendarService.getEvents({ startsFrom: starts[0], to: starts[starts.length - 1] })
    : [];
  const seen = new Set(existing.map((event) => eventKey(event as CalendarEventInput)));

  return rows.map((row): ImportRow => {
    if (!row.event) return { ...row, status: "error" };
    const key = eventKey(row.event);
    if (seen.has(key)) return { ...row, status: "duplicate" };
    seen.add(key);
    return { ...row, status: "ready" };
  });
};

export const AcademicCalendarService = {
  async getSettings() {
    const context = getAcademicYearContext();
    if (context) return this.getSettingsForYear(context.academicYear);
    const state = await prisma.academicCalendarState.findUnique({
      where: { id: CURRENT_STATE_ID },
      include: { year: true },
    });
    return state ? serializeSettings(state.year) : null;
  },

  async getSettingsForYear(academicYear: number) {
    const year = await prisma.academicCalendarYear.findUnique({
      where: { academicYear },
    });
    return year ? serializeSettings(year) : null;
  },

  async saveSettings(input: CalendarSettingsInput, userId: string) {
    const context = getAcademicYearContext();
    if (context && (context.academicYear !== context.activeAcademicYear || input.academicYear < context.activeAcademicYear))
      throw new AppError("ปฏิทินปีเดิมเปิดดูได้อย่างเดียว กรุณากลับปีที่ใช้งานก่อนแก้ไข", 409, "ACADEMIC_YEAR_READ_ONLY");
    if (context && context.version > 1 && context.expectedVersion !== context.version)
      throw new AppError("ปีที่ใช้งานเปลี่ยนแล้ว กรุณาโหลดข้อมูลใหม่", 409, "ACADEMIC_YEAR_CHANGED");
    const term1Start = parseDate(input.term1Start, "term1Start");
    const term2Start = parseDate(input.term2Start, "term2Start");
    if (term2Start <= term1Start) {
      throw new BadRequestError("วันเปิดเทอม 2 ต้องหลังวันเปิดเทอม 1", "term2Start");
    }

    const data = {
      selectedTerm: input.selectedTerm,
      term1Start,
      term2Start,
      term1Name: requireText(input.term1Name, "term1Name"),
      term2Name: requireText(input.term2Name, "term2Name"),
      startWeekOnMonday: input.startWeekOnMonday,
      updatedBy: userId,
    };

    const year = await prisma.$transaction(async (transaction) => {
      if (context) {
        const [state] = await transaction.$queryRaw<{ academicYear: number; version: number }[]>`
          SELECT "academicYear", "version" FROM "academic_year_state" WHERE "id" = 'current' FOR SHARE
        `;
        if (!state || state.version !== context.version)
          throw new AppError("ปีที่ใช้งานเปลี่ยนแล้ว กรุณาโหลดข้อมูลใหม่", 409, "ACADEMIC_YEAR_CHANGED");
        if (input.academicYear < state.academicYear)
          throw new AppError("ปฏิทินปีเดิมเปิดดูได้อย่างเดียว", 409, "ACADEMIC_YEAR_READ_ONLY");
      }
      await transaction.academicYear.upsert({
        where: { academicYear: input.academicYear },
        create: { academicYear: input.academicYear, createdBy: userId },
        update: {},
      });
      const saved = await transaction.academicCalendarYear.upsert({
        where: { academicYear: input.academicYear },
        create: { academicYear: input.academicYear, ...data, createdBy: userId },
        update: data,
      });
      return saved;
    });
    return serializeSettings(year);
  },

  async getEvents(query: CalendarEventQuery) {
    const from = query.from ? parseDate(query.from, "from") : undefined;
    const to = query.to ? parseDate(query.to, "to") : undefined;
    const startsFrom = query.startsFrom ? parseDate(query.startsFrom, "startsFrom") : undefined;
    if (from && to && from > to) {
      throw new BadRequestError("วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น", "to");
    }
    if (startsFrom && to && startsFrom > to) {
      throw new BadRequestError("วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น", "to");
    }

    const where: Prisma.AcademicCalendarEventWhereInput = {
      ...(from ? { endDate: { gte: from } } : {}),
      ...(to || startsFrom ? {
        startDate: {
          ...(startsFrom ? { gte: startsFrom } : {}),
          ...(to ? { lte: to } : {}),
        },
      } : {}),
    };
    const events = await prisma.academicCalendarEvent.findMany({
      where,
      orderBy: [{ startDate: "asc" }, { startTime: { sort: "asc", nulls: "first" } }, { title: "asc" }, { id: "asc" }],
      ...(query.limit ? { take: query.limit } : {}),
    });
    return events.map(serializeEvent);
  },

  async createEvent(input: CalendarEventInput, userId: string) {
    const event = await prisma.academicCalendarEvent.create({
      data: { ...eventData(input), createdBy: userId, updatedBy: userId },
    });
    return serializeEvent(event);
  },

  async previewImport(file: File) {
    return { rows: await checkImport(file) };
  },

  /** ตรวจไฟล์ใหม่ทั้งหมดอีกครั้ง ไม่เชื่อผลตรวจที่ส่งมาจากหน้าจอ */
  async importEvents(file: File, userId: string) {
    const rows = await checkImport(file);
    const ready = rows.flatMap(({ status, event }) => (status === "ready" && event ? [event] : []));
    if (ready.length === 0) throw new BadRequestError("ไม่มีกิจกรรมที่นำเข้าได้ในไฟล์นี้", "file");
    const { count } = await prisma.academicCalendarEvent.createMany({
      data: ready.map((event) => ({ ...eventData(event), createdBy: userId, updatedBy: userId })),
    });
    return { imported: count, skipped: rows.length - count };
  },

  async updateEvent(id: string, input: CalendarEventInput, userId: string) {
    const event = await prisma.academicCalendarEvent.update({
      where: { id },
      data: { ...eventData(input), updatedBy: userId },
    });
    return serializeEvent(event);
  },

  async deleteEvent(id: string) {
    await prisma.academicCalendarEvent.delete({ where: { id } });
    return { success: true, message: "ลบกิจกรรมเรียบร้อยแล้ว" };
  },
};
