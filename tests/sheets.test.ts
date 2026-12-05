import { expect, it } from "vitest";
import { parseCsv } from "../app/sheets";
it("preserves empty columns, quoted commas, newlines and escaped quotes", () => {
  expect(
    parseCsv(
      '\uFEFFID,Name,Email,Rank\r\n,"Vistaluz, ""Eli""",demo@example.com,\r\n,Ari,"line one\nline two",',
    ),
  ).toEqual([
    ["ID", "Name", "Email", "Rank"],
    ["", 'Vistaluz, "Eli"', "demo@example.com", ""],
    ["", "Ari", "line one\nline two", ""],
  ]);
});
it("rejects unclosed quoted cells and excessive columns", () => {
  expect(() => parseCsv('ID,Name\n,"Ari')).toThrow();
  expect(() => parseCsv(Array(51).fill("Name").join(","))).toThrow();
});
