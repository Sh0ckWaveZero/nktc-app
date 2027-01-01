import * as XLSX from "xlsx";
import { BadRequestError } from "@/libs/errors";
import type { CellValue, SheetRow } from "@/libs/spreadsheet-file";
import type { CalendarEventInput } from "./model";

export interface ParsedEventRow {
  row: number;
  event: CalendarEventInput | null;
  /** ชื่อตามในไฟล์ ใช้บอกว่าแถวไหนเมื่ออ่านไม่ผ่าน */
  title: string;
  errors: string[];
}

const COLUMNS = {
  title: "ชื่อกิจกรรม",
  category: "ประเภท",
  startDate: "วันเริ่มต้น",
  endDate: "วันสิ้นสุด",
  startTime: "เวลาเริ่ม",
  endTime: "เวลาสิ้นสุด",
  location: "สถานที่",
  participants: "ผู้เข้าร่วม",
  description: "รายละเอียด",
} as const;
type Field = keyof typeof COLUMNS;
const FIELDS = Object.keys(COLUMNS) as Field[];
const REQUIRED: Field[] = ["title", "category", "startDate"];

const CATEGORIES = new Map<string, CalendarEventInput["category"]>([
  ["วันหยุด", "holiday"],
  ["กิจกรรม", "activity"],
  ["สอบ", "exam"],
  ["ประชุม", "meeting"],
]);

const BUDDHIST_ERA_OFFSET = 543;
const FIRST_BUDDHIST_YEAR = 2400;
/** อักขระควบคุม และอักขระกลับทิศที่ทำให้ข้อความที่เห็นต่างจากข้อความจริง ยกเว้นขึ้นบรรทัดใหม่ */
const HIDDEN_CHARACTERS = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/;
/** ข้อความที่โปรแกรมตารางจะรันเป็นสูตรเมื่อส่งออกแล้วเปิดใหม่ */
const FORMULA_START = /^[=+\-@]/m;

const toDateKey = (year: number, month: number, day: number): string | null => {
  const christianYear = year >= FIRST_BUDDHIST_YEAR ? year - BUDDHIST_ERA_OFFSET : year;
  const date = new Date(Date.UTC(christianYear, month - 1, day));
  const isReal = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return isReal && christianYear >= 2000 && christianYear <= 2100 ? date.toISOString().slice(0, 10) : null;
};

/** รับวันที่ของ Excel, 2026-12-29 และ 29/12/2569 (วันก่อนเดือน ปี พ.ศ. หรือ ค.ศ.) */
const readDate = (cell: CellValue): string | null => {
  if (typeof cell !== "string") {
    if (!("serial" in cell)) return null;
    const parsed = XLSX.SSF.parse_date_code(cell.serial, { date1904: cell.date1904 });
    return parsed ? toDateKey(parsed.y, parsed.m, parsed.d) : null;
  }
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(cell);
  if (iso) return toDateKey(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const local = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(cell);
  return local ? toDateKey(Number(local[3]), Number(local[2]), Number(local[1])) : null;
};

/** รับเวลาของ Excel, 8:30, 08:30 และ 8.30 คืนค่าว่างเมื่อไม่ได้กรอก และ null เมื่ออ่านไม่ได้ */
const readTime = (cell: CellValue): string | null => {
  if (cell === "") return "";
  let hours: number;
  let minutes: number;
  if (typeof cell === "string") {
    const match = /^(\d{1,2})[:.](\d{2})$/.exec(cell);
    if (!match) return null;
    [hours, minutes] = [Number(match[1]), Number(match[2])];
  } else {
    if (!("serial" in cell) || cell.serial < 0 || cell.serial >= 1) return null;
    const total = Math.round(cell.serial * 24 * 60);
    [hours, minutes] = [Math.floor(total / 60), total % 60];
  }
  if (hours > 23 || minutes > 59) return null;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

/** เวลาสิ้นสุดเทียบกับเวลาเริ่มเฉพาะกิจกรรมที่จบในวันเดียว */
export const getTimeProblem = ({
  startDate,
  endDate,
  startTime,
  endTime,
}: Pick<CalendarEventInput, "startDate" | "endDate" | "startTime" | "endTime">): string | null => {
  if (!endTime) return null;
  if (!startTime) return "กรุณาระบุเวลาเริ่ม";
  return startDate === endDate && endTime <= startTime ? "เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่ม" : null;
};

const readHeader = (header: SheetRow | undefined): Map<Field, number> => {
  if (!header) throw new BadRequestError("ไม่พบข้อมูลในไฟล์", "file");
  const names = header.cells.map((cell) => (typeof cell === "string" ? cell.replace(/\*/g, "").trim() : ""));
  const positions = new Map<Field, number>();
  for (const field of FIELDS) {
    const at = names.indexOf(COLUMNS[field]);
    if (at !== names.lastIndexOf(COLUMNS[field]))
      throw new BadRequestError(`มีคอลัมน์ "${COLUMNS[field]}" ซ้ำกัน`, "file");
    if (at >= 0) positions.set(field, at);
  }
  const missing = REQUIRED.filter((field) => !positions.has(field)).map((field) => COLUMNS[field]);
  if (missing.length > 0)
    throw new BadRequestError(`ไม่พบคอลัมน์ ${missing.join(", ")} ในแถวแรก กรุณาใช้แบบฟอร์ม`, "file");
  return positions;
};

const textErrors = (value: string, name: string, maxLength: number): string[] => [
  ...(value.length > maxLength ? [`${name}ยาวเกิน ${maxLength} ตัวอักษร`] : []),
  ...(HIDDEN_CHARACTERS.test(value) ? [`${name}มีอักขระที่มองไม่เห็น`] : []),
  ...(FORMULA_START.test(value) ? [`${name}ขึ้นต้นด้วย = + - หรือ @ ไม่ได้`] : []),
];

const parseRow = ({ row, cells }: SheetRow, positions: Map<Field, number>): ParsedEventRow => {
  const cell = (field: Field): CellValue => cells[positions.get(field) ?? -1] ?? "";
  const text = (field: Field): string => {
    const value = cell(field);
    return typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
  };
  const [title, description, categoryName] = [text("title"), text("description"), text("category")];
  const category = CATEGORIES.get(categoryName);
  const startDate = readDate(cell("startDate"));
  const hasEndDate = cell("endDate") !== "";
  const endDate = hasEndDate ? readDate(cell("endDate")) : startDate;

  const [startTime, endTime] = [readTime(cell("startTime")), readTime(cell("endTime"))];
  const [location, participants] = [text("location"), text("participants")];
  const timeProblem =
    startDate && endDate && startTime !== null && endTime !== null
      ? getTimeProblem({ startDate, endDate, startTime, endTime })
      : null;

  const formulas = FIELDS.filter((field) => {
    const value = cell(field);
    return typeof value === "object" && "formula" in value;
  });
  const errors =
    formulas.length > 0
      ? formulas.map((field) => `${COLUMNS[field]}เป็นสูตร กรุณาใส่เป็นค่า`)
      : [
          ...(title ? textErrors(title, COLUMNS.title, 150) : ["ไม่มีชื่อกิจกรรม"]),
          ...(category ? [] : [`ประเภทต้องเป็น ${[...CATEGORIES.keys()].join(", ")}`]),
          ...(startDate ? [] : ["วันเริ่มต้นไม่ถูกต้อง"]),
          ...(endDate || !hasEndDate ? [] : ["วันสิ้นสุดไม่ถูกต้อง"]),
          ...(startDate && endDate && endDate < startDate ? ["วันสิ้นสุดอยู่ก่อนวันเริ่มต้น"] : []),
          ...(startTime === null ? ["เวลาเริ่มไม่ถูกต้อง"] : []),
          ...(endTime === null ? ["เวลาสิ้นสุดไม่ถูกต้อง"] : []),
          ...(timeProblem ? [timeProblem] : []),
          ...textErrors(location, COLUMNS.location, 150),
          ...textErrors(participants, COLUMNS.participants, 300),
          ...textErrors(description, COLUMNS.description, 1000),
        ];

  return {
    row,
    title: title.replace(new RegExp(HIDDEN_CHARACTERS, "g"), "").slice(0, 150),
    errors,
    event:
      errors.length === 0 && category && startDate && endDate
        ? {
            title,
            category,
            startDate,
            endDate,
            ...(startTime ? { startTime } : {}),
            ...(endTime ? { endTime } : {}),
            ...(location ? { location } : {}),
            ...(participants ? { participants } : {}),
            ...(description ? { description } : {}),
          }
        : null,
  };
};

export const parseCalendarEvents = ([header, ...rows]: SheetRow[]): ParsedEventRow[] => {
  const positions = readHeader(header);
  if (rows.length === 0) throw new BadRequestError("ไม่พบกิจกรรมในไฟล์ กรุณากรอกอย่างน้อย 1 แถว", "file");
  return rows.map((row) => parseRow(row, positions));
};
