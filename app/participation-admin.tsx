"use client";
import { useState } from "react";
import {
  activityTitle,
  confirmAttendance,
  engagementOf,
  type EngagementState,
} from "./engagement";
import { type Member, type State } from "./model";
import { presentationEvent } from "./presentation-events";
import { update } from "./store";
import { Pill } from "./ui";

export function AttendanceDesk({
  state,
  visible,
  role,
}: {
  state: State;
  visible: Member[];
  role: number;
}) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const reviewers = [0, 1, 2, 6];
  const inScope = new Map(visible.map((member) => [member.id, member]));
  const rows = engagementOf(state).participation.filter((row) =>
    inScope.has(row.member),
  );
  function confirm(row: EngagementState["participation"][number]) {
    try {
      update((current) =>
        confirmAttendance(
          current,
          row.member,
          row.activity,
          (member) => reviewers.includes(role) && inScope.has(member.id),
        ),
      );
      setMessage("Attendance confirmed and simulated points awarded.");
      setError("");
      if (row.activity === "coastal-cleanup")
        presentationEvent("attendance-confirmed", row.activity);
    } catch (failure) {
      setError((failure as Error).message);
      setMessage("");
    }
  }
  return (
    <section className="panel stack">
      <h2>Activity attendance</h2>
      <p>
        Confirm a fictional registration to award simulated points once. The
        queue follows your organizational scope.
      </p>
      {message && (
        <p role="status" className="success">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Activity</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.member + row.activity}>
                <td>
                  {inScope.get(row.member)?.name}
                  <small>{row.member}</small>
                </td>
                <td>{activityTitle(row.activity)}</td>
                <td>
                  <Pill>
                    {row.attended
                      ? "Attendance confirmed"
                      : "Interest registered"}
                  </Pill>
                </td>
                <td>
                  {!row.attended && reviewers.includes(role) && (
                    <button
                      className="primary"
                      data-present={
                        row.activity === "coastal-cleanup"
                          ? "confirm-attendance"
                          : undefined
                      }
                      onClick={() => confirm(row)}
                    >
                      Confirm attendance
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && (
        <p className="empty">
          There are no activity registrations in this scope. Register interest
          in the Member Portal first.
        </p>
      )}
    </section>
  );
}
