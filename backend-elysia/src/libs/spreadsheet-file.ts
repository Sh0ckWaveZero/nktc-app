import { inflateRawSync } from "node:zlib";
import * as XLSX from "xlsx";
import { AppError, BadRequestError } from "./errors";

/**
 * อ่านไฟล์ .xlsx และ .csv ที่ผู้ใช้อัปโหลด โดยถือว่าไฟล์ไม่น่าไว้ใจ
 * ตรวจจากเนื้อไฟล์ ไม่เชื่อนามสกุลหรือ Content-Type และไม่เขียนไฟล์ลงดิสก์
 */
export const MAX_FILE_BYTES = 1024 * 1024;
export const MAX_ROWS = 500;
export const MAX_COLUMNS = 20;
const MAX_CELL_LENGTH = 2000;
const MAX_UNZIPPED_BYTES = 10 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 200;

export type CellValue = string | { serial: number; date1904: boolean } | { formula: true };
export interface SheetRow {
  /** เลขแถวตามที่เห็นในโปรแกรมตาราง */
  row: number;
  cells: CellValue[];
}

const broken = () => new BadRequestError("ไฟล์เสียหายหรือไม่ใช่ไฟล์ Excel (.xlsx) ที่ถูกต้อง", "file");
const unsafe = (reason: string) => new AppError(`ไม่รับไฟล์นี้เพื่อความปลอดภัย: ${reason}`, 400, "UNSAFE_FILE");
const tooManyRows = () => new BadRequestError(`นำเข้าได้ครั้งละไม่เกิน ${MAX_ROWS} แถว กรุณาแบ่งไฟล์`, "file");
const tooManyColumns = () => new BadRequestError(`ไฟล์มีคอลัมน์เกิน ${MAX_COLUMNS} คอลัมน์ กรุณาใช้แบบฟอร์ม`, "file");

const LOCAL_HEADER = 0x04034b50;
const CENTRAL_HEADER = 0x02014b50;
const END_OF_ZIP = 0x06054b50;

const FORBIDDEN_PARTS: [RegExp, string][] = [
  [/vbaproject|vbadata|\/macrosheets\/|\/dialogsheets\//i, "ไฟล์มีมาโคร"],
  [/\/(embeddings|activex|ctrlprops)\//i, "ไฟล์มีวัตถุฝังอยู่"],
  [/\/externallinks\/|connections\.xml$|\/querytables\//i, "ไฟล์เชื่อมต่อข้อมูลภายนอก"],
];

const findEndOfZip = (file: Buffer): number => {
  // ท้าย zip มี comment ได้ไม่เกิน 65535 ไบต์
  for (let at = file.length - 22; at >= Math.max(0, file.length - 22 - 0xffff); at--)
    if (file.readUInt32LE(at) === END_OF_ZIP) return at;
  throw broken();
};

const unzipEntry = (file: Buffer, central: number, budget: number): Buffer => {
  const flags = file.readUInt16LE(central + 8);
  const method = file.readUInt16LE(central + 10);
  const packedSize = file.readUInt32LE(central + 20);
  const size = file.readUInt32LE(central + 24);
  const local = file.readUInt32LE(central + 42);
  if (flags & 1) throw unsafe("ไฟล์ถูกเข้ารหัส");
  if (size > budget) throw unsafe("ไฟล์ขยายแล้วใหญ่ผิดปกติ");
  if (file.readUInt32LE(local) !== LOCAL_HEADER) throw broken();

  // หัวไฟล์สองชุดใน zip ต้องตรงกัน ไม่งั้นไลบรารีอาจอ่านคนละเนื้อหากับที่ตรวจ
  const nameLength = file.readUInt16LE(central + 28);
  const localNameLength = file.readUInt16LE(local + 26);
  const name = file.subarray(central + 46, central + 46 + nameLength);
  const localName = file.subarray(local + 30, local + 30 + localNameLength);
  const hasSizesAfterData = Boolean(flags & 8);
  if (
    !name.equals(localName) ||
    file.readUInt16LE(local + 8) !== method ||
    (!hasSizesAfterData && (file.readUInt32LE(local + 18) !== packedSize || file.readUInt32LE(local + 22) !== size))
  )
    throw broken();

  const start = local + 30 + localNameLength + file.readUInt16LE(local + 28);
  const packed = file.subarray(start, start + packedSize);
  if (packed.length !== packedSize) throw broken();
  if (method !== 0 && method !== 8) throw broken();
  // แตกจริงพร้อมเพดาน เพราะขนาดที่ไฟล์แจ้งไว้ปลอมได้
  const content = method === 0 ? packed : inflateRawSync(packed, { maxOutputLength: Math.max(size, 1) });
  if (content.length !== size) throw broken();
  return content;
};

/** ตรวจทุกไฟล์ใน .xlsx ก่อนส่งให้ไลบรารีอ่าน */
const inspectXlsx = (file: Buffer) => {
  const end = findEndOfZip(file);
  const count = file.readUInt16LE(end + 10);
  if (count === 0 || count > MAX_ZIP_ENTRIES) throw unsafe("มีไฟล์ย่อยมากผิดปกติ");

  const names = new Set<string>();
  let central = file.readUInt32LE(end + 16);
  let budget = MAX_UNZIPPED_BYTES;
  for (let index = 0; index < count; index++) {
    if (file.readUInt32LE(central) !== CENTRAL_HEADER) throw broken();
    const nameLength = file.readUInt16LE(central + 28);
    const name = file.subarray(central + 46, central + 46 + nameLength).toString("utf8");
    const path = `/${name.toLowerCase()}`;
    if (names.has(path) || /\\|\0|\/\.\.?\/|^\/\//.test(path)) throw unsafe("ชื่อไฟล์ย่อยผิดปกติ");
    names.add(path);
    const forbidden = FORBIDDEN_PARTS.find(([pattern]) => pattern.test(path));
    if (forbidden) throw unsafe(forbidden[1]);

    const content = unzipEntry(file, central, budget);
    budget -= content.length;
    if (/\.(xml|rels)$/.test(path)) {
      // XML ของ Excel เป็น UTF-8 เสมอ ชุดอักขระอื่นใช้ซ่อนคำที่ตรวจได้
      if (content.includes(0)) throw unsafe("ไฟล์ใช้ชุดอักขระที่ไม่รองรับ");
      const xml = content.toString("latin1");
      if (/<!(DOCTYPE|ENTITY)/i.test(xml)) throw unsafe("ไฟล์มีคำสั่ง XML ที่ไม่อนุญาต");
      // ไฟล์ปกติก็มี <Default> ของมาโครได้ จึงดูเฉพาะชิ้นส่วนที่ประกาศใช้จริง แม้จะเปลี่ยนชื่อไฟล์มาหลบ
      if (path === "/[content_types].xml" && /<Override\b[^>]*(macroEnabled|vbaProject)/i.test(xml))
        throw unsafe("ไฟล์มีมาโคร");
      if (path.endsWith(".rels") && /relationships\/(vbaProject|oleObject|externalLink|attachedToolbars)/i.test(xml))
        throw unsafe("ไฟล์อ้างถึงมาโครหรือข้อมูลภายนอก");
    }
    central += 46 + nameLength + file.readUInt16LE(central + 30) + file.readUInt16LE(central + 32);
  }
  if (!names.has("/[content_types].xml") || !names.has("/xl/workbook.xml")) throw broken();
};

const checkRow = (cells: CellValue[], row: number) => {
  if (cells.some((cell) => typeof cell === "string" && cell.length > MAX_CELL_LENGTH))
    throw new BadRequestError(`แถว ${row} มีข้อความยาวเกิน ${MAX_CELL_LENGTH} ตัวอักษร`, "file");
};
const isBlank = (cells: CellValue[]) => cells.every((cell) => cell === "");

const readXlsx = (file: Buffer): SheetRow[] => {
  let workbook: XLSX.WorkBook;
  try {
    inspectXlsx(file);
    workbook = XLSX.read(file, {
      type: "buffer",
      sheets: 0,
      sheetRows: MAX_ROWS + 2,
      cellHTML: false,
      cellStyles: false,
      bookVBA: false,
      cellFormula: true,
      cellNF: true, // รูปแบบของช่องบอกว่าตัวเลขนั้นเป็นวันที่
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw broken();
  }

  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet?.["!ref"]) return [];
  const used = XLSX.utils.decode_range(sheet["!ref"]);
  if (XLSX.utils.decode_range(sheet["!fullref"] ?? sheet["!ref"]).e.r > 100_000) throw tooManyRows();
  const date1904 = Boolean(workbook.Workbook?.WBProps?.date1904);
  const rows: SheetRow[] = [];
  for (let r = used.s.r; r <= used.e.r; r++) {
    const cells = Array.from({ length: MAX_COLUMNS }, (_, c): CellValue => {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })] as XLSX.CellObject | undefined;
      if (!cell) return "";
      if (cell.f !== undefined) return { formula: true };
      if (cell.t === "n" && typeof cell.v === "number" && XLSX.SSF.is_date(String(cell.z ?? "")))
        return { serial: cell.v, date1904 };
      return cell.v === undefined ? "" : String(cell.v).trim();
    });
    if (isBlank(cells)) continue;
    checkRow(cells, r + 1);
    rows.push({ row: r + 1, cells });
  }
  if (rows.length > MAX_ROWS + 1 || used.e.r > MAX_ROWS) throw tooManyRows();
  return rows;
};

/** Excel ภาษาไทยบันทึก CSV เป็น windows-874 ส่วนโปรแกรมอื่นใช้ UTF-8 */
const decodeCsv = (file: Buffer): string => {
  if (file.includes(0)) throw unsafe("เนื้อไฟล์ไม่ใช่ข้อความ CSV");
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(file);
  } catch {
    return new TextDecoder("windows-874").decode(file);
  }
};

const readCsv = (file: Buffer): SheetRow[] => {
  const source = decodeCsv(file).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const header = source.slice(0, source.indexOf("\n") >>> 0);
  const delimiter = [",", ";", "\t"].reduce((best, item) =>
    header.split(item).length > header.split(best).length ? item : best,
  );
  const rows: SheetRow[] = [];
  let cells: string[] = [];
  let value = "";
  let isQuoted = false;
  let row = 1;

  const endCell = () => {
    if (cells.length >= MAX_COLUMNS) throw tooManyColumns();
    cells.push(value.trim());
    value = "";
  };
  const endRow = () => {
    endCell();
    if (!isBlank(cells)) {
      checkRow(cells, row);
      rows.push({ row, cells });
      if (rows.length > MAX_ROWS + 1) throw tooManyRows();
    }
    cells = [];
    row += 1;
  };

  for (let at = 0; at < source.length; at++) {
    const char = source[at];
    if (isQuoted) {
      if (char !== '"') value += char;
      else if (source[at + 1] === '"') {
        value += '"';
        at += 1;
      } else isQuoted = false;
    } else if (char === '"' && value.trim() === "") {
      value = "";
      isQuoted = true;
    } else if (char === delimiter) endCell();
    else if (char === "\n") endRow();
    else value += char;
  }
  if (isQuoted) throw new BadRequestError("ไฟล์ CSV มีเครื่องหมายคำพูดที่ไม่ปิด", "file");
  if (value || cells.length > 0) endRow();
  return rows;
};

const isZip = (file: Buffer) => file.length > 22 && file.readUInt32LE(0) === LOCAL_HEADER;

/** คืนแถวที่มีข้อมูลของแผ่นงานแรก แถวแรกคือหัวตาราง */
export const readSpreadsheet = async (upload: File): Promise<SheetRow[]> => {
  if (upload.size === 0) throw new BadRequestError("ไฟล์ว่างเปล่า", "file");
  if (upload.size > MAX_FILE_BYTES) throw new AppError("ไฟล์ต้องมีขนาดไม่เกิน 1 MB", 413, "FILE_TOO_LARGE");
  const extension = /\.([a-z0-9]+)$/i.exec(upload.name)?.[1].toLowerCase();
  if (extension !== "xlsx" && extension !== "csv")
    throw new BadRequestError("รองรับเฉพาะไฟล์ .xlsx และ .csv", "file");

  const file = Buffer.from(await upload.arrayBuffer());
  if (extension === "csv") return readCsv(file);
  if (!isZip(file)) throw broken();
  return readXlsx(file);
};
