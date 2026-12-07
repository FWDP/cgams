import { districtById, districtDirectory, districtNotice } from "./districts";
import { type Row } from "./model";
export const columns = ["ID", "Name", "Email", "Rank"];
const allowed = ["xlsx", "csv"];
export async function readSheet(file: File) {
  const ext = file.name.split(".").at(-1)?.toLowerCase() ?? "";
  if (!allowed.includes(ext) || file.size > 2_000_000)
    throw Error("Choose an Excel (.xlsx) or CSV file under 2 MB.");
  if (ext === "csv") return parseCsv(await file.text());
  const { Workbook } = await import("exceljs");
  const book = new Workbook();
  await book.xlsx.load(await file.arrayBuffer());
  const sheet = book.worksheets[0];
  if (!sheet || sheet.rowCount > 1001 || sheet.columnCount > 50)
    throw Error("Use a worksheet with up to 1,000 records and 50 columns.");
  return Array.from({ length: sheet.rowCount }, (_, i) =>
    Array.from({ length: sheet.columnCount }, (_, j) => {
      const value = sheet.getRow(i + 1).getCell(j + 1).value;
      return typeof value === "string" || typeof value === "number"
        ? String(value)
        : "";
    }),
  );
}
export async function downloadSheet(
  rows: (Row & { district?: number })[],
  name: string,
) {
  const { Workbook } = await import("exceljs");
  const book = new Workbook();
  const sheet = book.addWorksheet("Synthetic roster");
  sheet.addRow([
    ...columns,
    "District number",
    "District name",
    "PCG code",
    "PCGA code",
  ]);
  rows.forEach((r) => {
    const district = districtById(r.district ?? 0);
    sheet.addRow([
      r.id,
      r.name,
      r.email,
      r.rank,
      district?.number,
      district?.name,
      district?.pcgCode,
      district?.pcgaCode,
    ]);
  });
  const reference = book.addWorksheet("District reference");
  reference.addRow([
    "District number",
    "District name",
    "PCG code",
    "PCGA code",
  ]);
  districtDirectory.forEach((district) =>
    reference.addRow([
      district.number,
      district.name,
      district.pcgCode,
      district.pcgaCode,
    ]),
  );
  reference.addRow([districtNotice]);
  const data = await book.xlsx.writeBuffer();
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(data)], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name + ".xlsx";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseCsv(source: string): string[][] {
  const text = source.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [],
    field = "",
    quoted = false,
    closed = false;
  const append = () => {
    row.push(field);
    field = "";
    closed = false;
    if (row.length > 50) throw Error("Maximum 50 columns per upload.");
  };
  const finish = () => {
    append();
    if (row.some((cell) => cell.trim())) rows.push(row);
    row = [];
    if (rows.length > 1001) throw Error("Maximum 1,000 records per upload.");
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') {
        field += ch;
        continue;
      }
      if (text[i + 1] === '"') {
        field += '"';
        i++;
        continue;
      }
      quoted = false;
      closed = true;
      continue;
    }
    if (ch === ",") {
      append();
      continue;
    }
    if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      finish();
      continue;
    }
    if (closed) throw Error("Unexpected text after a quoted CSV field.");
    if (ch === '"') {
      if (field) throw Error("Unexpected quote in CSV field.");
      quoted = true;
      continue;
    }
    field += ch;
  }
  if (quoted) throw Error("A quoted CSV field was not closed.");
  finish();
  return rows;
}
