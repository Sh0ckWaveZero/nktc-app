import { beforeEach, describe, expect, it, mock } from "bun:test";
import { deflateRawSync } from "node:zlib";
import * as XLSX from "xlsx";

process.env.JWT_SECRET = "test-jwt-secret-minimum-32-chars!!";

const createMany = mock(async ({ data }: { data: unknown[] }) => ({ count: data.length }));
const findMany = mock(async (): Promise<unknown[]> => []);
mock.module("@/libs/prisma", () => ({
  prisma: {
    academicCalendarEvent: { createMany, findMany },
    user: { findUnique: async ({ where }: { where: { id: string } }) => ({ id: where.id, username: where.id, role: "Admin", status: "active" }) },
  },
}));
mock.module("@/infrastructure/logging", () => ({
  logger: { info: mock(), warn: mock(), error: mock(), debug: mock() },
  createLogger: () => ({ info: mock(), warn: mock(), error: mock(), debug: mock() }),
}));

const { Elysia } = await import("elysia");
const { jwt } = await import("@elysiajs/jwt");
const { errorHandler } = await import("@/plugins/error-handler");
const { academicCalendar } = await import("@/modules/academic-calendar");
const app = new Elysia().use(errorHandler).use(academicCalendar);

const HEADER = ["ชื่อกิจกรรม*", "ประเภท*", "วันเริ่มต้น*", "วันสิ้นสุด", "รายละเอียด"];
const GOOD = ["ไหว้ครู", "กิจกรรม", "11/06/2569", "", ""];

const csv = (...rows: string[][]) => new File([[HEADER, ...rows].map((row) => row.join(",")).join("\n")], "events.csv");
const sheetFile = (sheet: XLSX.WorkSheet, name = "events.xlsx", bookType: XLSX.BookType = "xlsx") => {
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "กิจกรรม");
  return new File([XLSX.write(book, { type: "buffer", bookType, compression: true })], name);
};
const xlsx = (...rows: unknown[][]) => sheetFile(XLSX.utils.aoa_to_sheet([HEADER, ...rows]));

interface Part { name: string; content: string | Buffer; declaredSize?: number; flags?: number; localName?: string }
/** สร้าง zip เอง เพื่อปลอมค่าที่โปรแกรมปกติไม่เขียน */
const zip = (parts: Part[]) => {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const { name, content, declaredSize, flags = 0, localName = name } of parts) {
    const raw = Buffer.from(content);
    const packed = deflateRawSync(raw);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(flags, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(declaredSize ?? raw.length, 22);
    local.writeUInt16LE(Buffer.byteLength(localName), 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(flags, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(packed.length, 20);
    central.writeUInt32LE(declaredSize ?? raw.length, 24);
    central.writeUInt16LE(Buffer.byteLength(name), 28);
    central.writeUInt32LE(offset, 42);
    const written = Buffer.concat([local, Buffer.from(localName), packed]);
    locals.push(written);
    centrals.push(Buffer.concat([central, Buffer.from(name)]));
    offset += written.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(parts.length, 8);
  end.writeUInt16LE(parts.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return new File([Buffer.concat([...locals, directory, end])], "events.xlsx");
};
interface ImportBody {
  rows: { status: string; errors: string[]; event: Record<string, string> | null }[];
  errorCode?: string;
}
const BASE: Part[] = [
  { name: "[Content_Types].xml", content: "<Types/>" },
  { name: "xl/workbook.xml", content: "<workbook/>" },
];

let userCount = 0;
let user = "";
const send = async (file: File, path = "/events/import/preview", signedIn = true) => {
  const token = await (await new Elysia()
    .use(jwt({ name: "jwt", secret: process.env.JWT_SECRET! }))
    .get("/sign", ({ jwt: signer }) => signer.sign({ sub: user }))
    .handle(new Request("http://localhost/sign"))).text();
  const body = new FormData();
  body.append("file", file);
  const response = await app.handle(new Request(`http://localhost/academic-calendar${path}`, {
    method: "POST", body, headers: signedIn ? { Authorization: `Bearer ${token}` } : {},
  }));
  return { status: response.status, body: (await response.json()) as ImportBody };
};
const firstRow = async (file: File) => (await send(file)).body.rows[0];

describe("calendar import", () => {
  beforeEach(() => {
    user = `importer-${userCount++}`; // ตัวจำกัดความถี่นับต่อผู้ใช้
    createMany.mockClear();
    findMany.mockReset();
    findMany.mockResolvedValue([]);
  });

  it("needs a login", async () => {
    expect((await send(csv(GOOD), undefined, false)).status).toBe(401);
  });

  it("reads csv and xlsx, with Buddhist, Christian and Excel dates", async () => {
    const expected = { title: "ไหว้ครู", category: "activity", startDate: "2026-06-11", endDate: "2026-06-11" };
    for (const date of ["11/06/2569", "11/6/2026", "2026-06-11", "2569-06-11"])
      expect(await firstRow(csv(["ไหว้ครู", "กิจกรรม", date, "", ""]))).toMatchObject({ row: 2, status: "ready", event: expected });

    const sheet = XLSX.utils.aoa_to_sheet([HEADER, GOOD]);
    sheet.C2 = { t: "n", v: 46184, z: "dd/mm/yyyy" };
    expect(await firstRow(sheetFile(sheet))).toMatchObject({ status: "ready", event: expected });
    expect(await firstRow(xlsx(GOOD))).toMatchObject({ status: "ready", event: expected });
  });

  it("reads csv saved by Thai Excel, with quotes, semicolons and a line break in a cell", async () => {
    const thai = (value: string) =>
      Buffer.from([...value].map((char) => (char.charCodeAt(0) >= 0xe01 ? char.charCodeAt(0) - 0xe00 + 0xa0 : char.charCodeAt(0))));
    const source = `${HEADER.join(";")}\r\n"สอบ ""กลางภาค""";สอบ;03/08/2569;07/08/2569;"ห้อง 1\nห้อง 2"\r\n`;
    expect(await firstRow(new File([thai(source)], "events.CSV"))).toMatchObject({
      status: "ready",
      event: { title: 'สอบ "กลางภาค"', endDate: "2026-08-07", description: "ห้อง 1\nห้อง 2" },
    });
  });

  it("explains what is wrong with each row", async () => {
    const { body } = await send(csv(
      ["", "กิจกรรม", "11/06/2569", "", ""],
      ["ก", "งานวัด", "31/02/2569", "", ""],
      ["ข", "สอบ", "11/06/2569", "10/06/2569", ""],
      ["ค", "สอบ", "11/06/2569", "xx", ""],
    ));
    expect(body.rows.map(({ errors }: { errors: string[] }) => errors)).toEqual([
      ["ไม่มีชื่อกิจกรรม"],
      ["ประเภทต้องเป็น วันหยุด, กิจกรรม, สอบ, ประชุม", "วันเริ่มต้นไม่ถูกต้อง"],
      ["วันสิ้นสุดอยู่ก่อนวันเริ่มต้น"],
      ["วันสิ้นสุดไม่ถูกต้อง"],
    ]);
  });

  it("reads times, place and participants, and refuses times that cannot be right", async () => {
    const header = [...HEADER, "เวลาเริ่ม", "เวลาสิ้นสุด", "สถานที่", "ผู้เข้าร่วม"];
    const read = async (start: unknown, end: unknown, endDate = "") =>
      firstRow(sheetFile(XLSX.utils.aoa_to_sheet([header, ["ประชุม", "ประชุม", "11/06/2569", endDate, "", start, end, "ห้อง 2", "ครูทุกคน"]])));

    expect((await read("8.30", "09:15")).event).toMatchObject({
      startTime: "08:30", endTime: "09:15", location: "ห้อง 2", participants: "ครูทุกคน",
    });
    expect((await read("15:00", "09:00", "12/06/2569")).status).toBe("ready");
    expect((await read("25:00", "")).errors).toEqual(["เวลาเริ่มไม่ถูกต้อง"]);
    expect((await read("10:00", "09:00")).errors).toEqual(["เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่ม"]);
    expect((await read("", "09:00")).errors).toEqual(["กรุณาระบุเวลาเริ่ม"]);

    const sheet = XLSX.utils.aoa_to_sheet([header, [...GOOD]]);
    sheet.F2 = { t: "n", v: 13.5 / 24, z: "h:mm" };
    expect((await firstRow(sheetFile(sheet))).event).toMatchObject({ startTime: "13:30" });
  });

  it("rejects formulas and hidden characters in a cell", async () => {
    for (const title of ["=cmd|' /C calc'!A0", "+1", "-1", "@SUM(1)", "งาน\u202Egnp"])
      expect((await firstRow(csv([title, "กิจกรรม", "11/06/2569", "", ""]))).status).toBe("error");
    const sheet = XLSX.utils.aoa_to_sheet([HEADER, GOOD]);
    sheet.A2 = { t: "s", v: "ไหว้ครู", f: 'HYPERLINK("http://evil","ไหว้ครู")' };
    expect((await firstRow(sheetFile(sheet))).errors).toEqual(["ชื่อกิจกรรมเป็นสูตร กรุณาใส่เป็นค่า"]);
  });

  it("imports only new, valid rows and re-checks the file itself", async () => {
    findMany.mockResolvedValue([{
      id: "1", title: "มีแล้ว", category: "exam", description: null,
      startDate: new Date("2026-06-11"), endDate: new Date("2026-06-11"),
    }]);
    const file = csv(GOOD, GOOD, ["มีแล้ว", "สอบ", "11/06/2569", "", ""], ["เสีย", "?", "", "", ""]);
    const preview = await send(file);
    expect(preview.body.rows.map(({ status }: { status: string }) => status)).toEqual(["ready", "duplicate", "duplicate", "error"]);
    expect(createMany).not.toHaveBeenCalled();

    expect((await send(file, "/events/import")).body as unknown).toEqual({ imported: 1, skipped: 3 });
    expect(createMany.mock.calls[0][0].data).toEqual([expect.objectContaining({ title: "ไหว้ครู", createdBy: user })]);
    expect((await send(csv(["เสีย", "?", "", "", ""]), "/events/import")).status).toBe(400);
  });

  it("rejects files that are not what their name says", async () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]);
    const files = [
      new File([png], "events.xlsx"),
      new File([png], "events.csv"),
      new File([await csv(GOOD).arrayBuffer()], "events.xlsx"),
      new File(["x"], "events.xls"),
      new File(["x"], "events.csv.exe"),
      new File([""], "events.csv"),
      zip([{ name: "readme.txt", content: "x" }]),
      zip([BASE[0], { name: "xl/workbook.bin", content: "x" }]),
    ];
    for (const file of files) expect((await send(file)).status).toBe(400);
    expect((await send(new File([Buffer.alloc(1024 * 1024 + 1, "a")], "events.csv"))).status).toBe(413);
  });

  it.each<[string, Part[]]>([
    ["a macro", [...BASE, { name: "xl/vbaProject.bin", content: "x" }]],
    ["a macro content type", [{ name: "[Content_Types].xml", content: '<Types><Override PartName="/xl/workbook.xml" ContentType="application/vnd.ms-excel.sheet.macroEnabled.main+xml"/></Types>' }, BASE[1]]],
    ["a renamed macro", [...BASE, { name: "xl/_rels/workbook.xml.rels", content: '<Relationship Type="http://schemas.microsoft.com/office/2006/relationships/vbaProject" Target="harmless.bin"/>' }]],
    ["an embedded object", [...BASE, { name: "xl/embeddings/oleObject1.bin", content: "x" }]],
    ["an external link", [...BASE, { name: "xl/externalLinks/externalLink1.xml", content: "<x/>" }]],
    ["an XML entity", [BASE[0], { name: "xl/workbook.xml", content: '<!DOCTYPE x [<!ENTITY a SYSTEM "file:///etc/passwd">]><x>&a;</x>' }]],
    ["UTF-16 XML", [BASE[0], { name: "xl/workbook.xml", content: Buffer.from("<!DOCTYPE x>", "utf16le") }]],
    ["a path outside the archive", [...BASE, { name: "xl/../../evil.xml", content: "<x/>" }]],
    ["an encrypted part", [BASE[0], { name: "xl/workbook.xml", content: "x", flags: 1 }]],
    ["a repeated part", [...BASE, BASE[1]]],
    ["too many parts", [...BASE, ...Array.from({ length: 200 }, (_, index) => ({ name: `xl/${index}.xml`, content: "" }))]],
    ["a zip bomb", [...BASE, { name: "xl/worksheets/sheet1.xml", content: Buffer.alloc(11 * 1024 * 1024) }]],
  ])("refuses %s", async (_name, parts) => {
    const { status, body } = await send(zip(parts));
    expect({ status, code: body.errorCode }).toEqual({ status: 400, code: "UNSAFE_FILE" });
  });

  it("refuses archives whose headers lie", async () => {
    const bomb = { name: "xl/worksheets/sheet1.xml", content: Buffer.alloc(5 * 1024 * 1024), declaredSize: 10 };
    expect((await send(zip([...BASE, bomb]))).status).toBe(400);
    expect((await send(zip([...BASE, { name: "xl/a.xml", localName: "xl/b.xml", content: "x" }]))).status).toBe(400);
    const real = Buffer.from(await xlsx(GOOD).arrayBuffer());
    expect((await send(new File([real.subarray(0, real.length - 60)], "events.xlsx"))).status).toBe(400);
  });

  it("limits rows and columns, and needs the template's columns", async () => {
    const many = Array.from({ length: 501 }, () => GOOD);
    for (const file of [csv(...many), xlsx(...many), csv(Array(21).fill("x")), new File(["a,b\n1,2"], "events.csv"), csv()])
      expect((await send(file)).status).toBe(400);
    expect((await send(xlsx(...many.slice(0, 500)))).body.rows).toHaveLength(500);
  });

  it("limits how often one person can upload", async () => {
    const statuses: number[] = [];
    for (let index = 0; index < 21; index++) statuses.push((await send(csv(GOOD))).status);
    expect(statuses.slice(0, 20).every((status) => status === 200)).toBe(true);
    expect(statuses[20]).toBe(429);
  });
});
