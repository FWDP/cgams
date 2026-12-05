import { describe, expect, it } from "vitest";
import {
  consolidate,
  officers,
  review,
  scope,
  seed,
  submitApplication,
} from "../app/model";
describe("synthetic membership", () => {
  it("seeds a deterministic, unique roster across seventeen districts", () => {
    const state = seed();
    expect(state.members).toEqual(seed().members);
    expect(new Set(state.members.map((m) => m.id)).size).toBe(5000);
    expect(new Set(state.members.map((m) => m.district)).size).toBe(17);
    expect(
      state.members.filter((m) => scope(3, 1, 1, 1, m)).length,
    ).toBeGreaterThan(0);
    expect(scope(3, 1, 2, 1, state.members[0])).toBe(false);
  });
  it("requires review by the assigned persona and activates only after oath completion", () => {
    let state = seed();
    expect(() => review(state, "DEMO-REVIEW", 0, "advance", "")).toThrow();
    for (const [index, role] of officers.entries()) {
      state = review(state, "DEMO-REVIEW", role, "advance", "DEMO-ORDER-001");
      expect(state.members).toHaveLength(
        index === officers.length - 1 ? 5001 : 5000,
      );
    }
    expect(state.members.at(-1)?.email).toBe("applicant@example.com");
    expect(() => review(state, "DEMO-REVIEW", 2, "advance", "")).toThrow();
  });
  it("returns and resubmits an application at the same review stage", () => {
    const state = review(
      seed(),
      "DEMO-REVIEW",
      2,
      "return",
      "Correct your name",
    );
    const app = state.applications.find((a) => a.code === "DEMO-REVIEW")!;
    expect(() => review(state, app.code, 2, "advance", "")).toThrow();
    const updated = submitApplication(state, { ...app, name: "Ari Maravela" });
    expect(updated.applications.find((a) => a.code === app.code)).toMatchObject(
      { stage: 1, correction: false, name: "Ari Maravela" },
    );
  });
});
describe("roster consolidation", () => {
  it("adds valid rows once and preserves stable identity for resolved matches", () => {
    const state = consolidate(seed(), "DEMO-RST-001");
    expect(state.members).toHaveLength(5001);
    expect(() => consolidate(state, "DEMO-RST-001")).toThrow();
    const duplicate = state.submissions.find((a) => a.id === "DEMO-RST-002")!;
    expect(() => consolidate(state, duplicate.id)).toThrow();
    duplicate.rows[0].resolution = "update";
    const updated = consolidate(state, duplicate.id);
    expect(updated.members).toHaveLength(5001);
    expect(updated.members[1].id).toBe(state.members[1].id);
    expect(updated.members[1].rank).toBe(duplicate.rows[0].rank);
  });
  it("rejects invalid rows without changing the original roster", () => {
    const state = seed();
    expect(() => consolidate(state, "DEMO-RST-003")).toThrow();
    expect(state.members).toHaveLength(5000);
    expect(state.submissions.at(-1)?.state).toBe("Pending");
  });
});
it("preserves permanent identity and changes assignment only after transfer approval", async () => {
  const { advanceTransfer } = await import("../app/model");
  const state = seed();
  const member = state.members[0];
  state.records["Membership transfers"] = [
    {
      id: "TRANSFER-1",
      title: "Transfer request",
      details: "Synthetic demo",
      date: "2026-12-05",
      district: 1,
      member: member.id,
      source: { district: 1, squadron: 1, division: 1 },
      destination: { district: 2, squadron: 2, division: 1 },
      status: "Requested",
    },
  ];
  expect(() => advanceTransfer(state, "TRANSFER-1", 1, 2)).toThrow();
  const endorsed = advanceTransfer(state, "TRANSFER-1", 1, 1);
  const acknowledged = advanceTransfer(endorsed, "TRANSFER-1", 1, 2);
  expect(acknowledged.members[0].district).toBe(1);
  expect(() => advanceTransfer(acknowledged, "TRANSFER-1", 1, 2)).toThrow();
  const approved = advanceTransfer(acknowledged, "TRANSFER-1", 0, 1);
  expect(approved.members[0]).toMatchObject({
    id: member.id,
    district: 2,
    squadron: 2,
  });
  expect(approved.members[0].history.at(-1)).toContain("Transfer approved");
});
