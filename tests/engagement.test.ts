import { expect, test } from "vitest";
import { districtDirectory } from "../app/districts";
import {
  confirmAttendance,
  demoMemberId,
  engagementOf,
  pointsBalance,
  redeemBenefit,
  registerActivity,
} from "../app/engagement";
import { seed } from "../app/model";

test("district master data retains the seeded district relationships and separate identifiers", () => {
  const state = seed();
  expect(districtDirectory.map((d) => d.id)).toEqual(
    Array.from({ length: 17 }, (_, i) => i + 1),
  );
  expect(districtDirectory.map((d) => d.id)).toEqual([
    ...new Set(state.members.map((m) => m.district)),
  ]);
  expect(districtDirectory[0]).toEqual({
    id: 1,
    number: "01",
    name: "National Capital Region - Central Luzon",
    pcgCode: "CGDNCR-CL",
    pcgaCode: "CGADNCR-CL",
  });
  expect(districtDirectory.at(-1)).toMatchObject({
    number: "17",
    name: "Kalayaan Island Group",
    pcgCode: "CGDKIG",
    pcgaCode: "CGADKIG",
  });
  expect(new Set(districtDirectory.map((d) => d.pcgaCode)).size).toBe(17);
});
test("attendance and redemption award and debit only once, with scope and expiration enforced", () => {
  const original = seed();
  const registered = registerActivity(
    original,
    demoMemberId,
    "coastal-cleanup",
    "2026-12-07",
  );
  expect(() =>
    registerActivity(registered, demoMemberId, "coastal-cleanup"),
  ).toThrow();
  expect(() =>
    confirmAttendance(registered, demoMemberId, "coastal-cleanup", () => false),
  ).toThrow();
  expect(() =>
    redeemBenefit(registered, demoMemberId, "kit", "2026-12-07"),
  ).toThrow();
  const attended = confirmAttendance(
    registered,
    demoMemberId,
    "coastal-cleanup",
    (member) => member.district === 1,
    "2026-12-07",
  );
  expect(pointsBalance(engagementOf(attended), demoMemberId)).toBe(140);
  expect(() =>
    confirmAttendance(attended, demoMemberId, "coastal-cleanup", () => true),
  ).toThrow();
  expect(() =>
    redeemBenefit(attended, demoMemberId, "kit", "2027-04-01"),
  ).toThrow();
  const redeemed = redeemBenefit(attended, demoMemberId, "kit", "2026-12-07");
  expect(pointsBalance(engagementOf(redeemed), demoMemberId)).toBe(60);
  expect(engagementOf(redeemed).redemptions[0].reference).toBe(
    "DEMO-VOUCHER-001",
  );
  expect(() =>
    redeemBenefit(redeemed, demoMemberId, "kit", "2026-12-07"),
  ).toThrow();
  expect(redeemed.members).toBe(original.members);
});
