"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, CreditCard, Gift, Home, UserRound } from "lucide-react";
import { districtLabel } from "./districts";
import { Emblem } from "./branding";
import {
  activityTitle,
  activities,
  benefits,
  engagementOf,
  pointsBalance,
  redeemBenefit,
  registerActivity,
  todayISO,
  demoMemberId,
} from "./engagement";
import { type Member } from "./model";
import { update, useDemo } from "./store";
import { Credential, History, Pill } from "./ui";
import { presentationEvent } from "./presentation-events";

export const memberSections = [
  "Home",
  "Activities",
  "My ID",
  "Rewards",
  "Profile",
] as const;
const navIcons = [Home, CalendarDays, CreditCard, Gift, UserRound];

export default function MemberExperience({
  member,
  section,
  invitation,
  idServices,
}: {
  member: Member;
  section: string | null;
  invitation?: string;
  idServices: ReactNode;
}) {
  const memberHref = (destination: string) => {
    const params = new URLSearchParams();
    if (destination !== "Home") params.set("section", destination);
    if (invitation) params.set("code", invitation);
    return "/member" + (params.size ? "?" + params : "");
  };
  const state = useDemo();
  const data = engagementOf(state);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const page = memberSections.find((label) => label === section) ?? "Home";
  const participation = data.participation.filter(
    (item) => item.member === member.id,
  );
  const points = pointsBalance(data, member.id);
  const vouchers = data.redemptions.filter((item) => item.member === member.id);
  const training = (state.records["Training & attendance"] ?? []).filter(
    (row) => row.member === member.id,
  );
  const completed = participation.filter((row) => row.attended);
  const activityNotices =
    (data.preferences[member.id] ?? true)
      ? participation.slice().reverse()
      : [];
  function act(action: () => void, note: string) {
    try {
      action();
      setMessage(note);
      setError("");
    } catch (failure) {
      setError((failure as Error).message);
      setMessage("");
    }
  }
  const sponsorContent = (placement: string) =>
    data.campaigns
      .filter(
        (campaign) =>
          campaign.placement === placement &&
          !campaign.paused &&
          campaign.from <= todayISO() &&
          campaign.until >= todayISO(),
      )
      .map((campaign) => (
        <article className="member-sponsor stack" key={campaign.id}>
          <Pill>Sponsored</Pill>
          <strong>{campaign.title}</strong>
          <p>
            {campaign.sponsor} · {campaign.copy}
          </p>
        </article>
      ));
  return (
    <>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="success" role="status">
          {message}
        </p>
      )}
      {page === "Home" && (
        <>
          <section className="panel stack member-welcome">
            <div className="row">
              <span className="member-avatar" aria-hidden="true">
                {member.name
                  .split(" ")
                  .filter(
                    (_, index, list) =>
                      index === 0 || index === list.length - 1,
                  )
                  .map((part) => part[0])
                  .join("")}
              </span>
              <div>
                <h2>Welcome, {member.name.split(" ")[0]}</h2>
                <p>
                  {member.rank} · {member.designation}
                </p>
              </div>
              <Pill>{member.status}</Pill>
            </div>
            <p>
              {districtLabel(member.district)} · Squadron {member.squadron} ·{" "}
              {member.id}
            </p>
            <div className="row filters">
              <Link className="button" href={memberHref("Activities")}>
                Browse activities
              </Link>
              <Link className="button" href={memberHref("Rewards")}>
                Rewards · {points} points
              </Link>
            </div>
          </section>
          <Credential member={member} />
          {idServices}
          <section className="panel stack">
            <h2>Announcements and activities</h2>
            <p>
              Explore the fictional volunteer calendar and scheduled training.
            </p>
            {activities.slice(0, 2).map((item) => (
              <Link key={item.id} href={memberHref("Activities")}>
                {item.title} · {item.date}
              </Link>
            ))}
            <p>
              Recent participation:{" "}
              {completed.length
                ? activityTitle(completed.at(-1)!.activity)
                : "No attendance recorded yet."}
            </p>
            {sponsorContent("Community announcements")}
          </section>
          <section className="panel stack">
            <h2>Technology access</h2>
            <p>
              {member.id === demoMemberId
                ? "Sponsor-funded demo access through Blue Current Foundation."
                : "Demo access available."}{" "}
              Coverage is separate from Auxiliary membership eligibility.
            </p>
            {sponsorContent("Member home")}
          </section>
        </>
      )}
      {page === "Activities" && (
        <section className="panel stack">
          <h2>Activities calendar</h2>
          <p>Fictional events for the demonstration.</p>
          {activities.map((item) => {
            const registration = participation.find(
              (row) => row.activity === item.id,
            );
            return (
              <article key={item.id} className="activity-item stack">
                <div className="row spread filters">
                  <h3>{item.title}</h3>
                  <Pill>{item.category}</Pill>
                </div>
                <p>
                  {item.date} · {item.points} simulated points after verified
                  attendance
                </p>
                <details>
                  <summary>Activity details</summary>
                  <p>{item.details}</p>
                </details>
                {registration ? (
                  <Pill>
                    {registration.attended
                      ? "Attendance confirmed"
                      : "Interest registered · awaiting attendance"}
                  </Pill>
                ) : (
                  <button
                    className="primary"
                    data-present={
                      item.id === "coastal-cleanup"
                        ? "register-activity"
                        : undefined
                    }
                    onClick={() =>
                      act(() => {
                        update((current) =>
                          registerActivity(current, member.id, item.id),
                        );
                        if (item.id === "coastal-cleanup")
                          presentationEvent("activity-registered", item.id);
                      }, "Interest registered. A demo administrator can now confirm attendance.")
                    }
                  >
                    Register interest
                  </button>
                )}
              </article>
            );
          })}
          <h3>Participation history</h3>
          {participation.length ? (
            participation.map((row) => (
              <p key={row.activity}>
                {activityTitle(row.activity)} ·{" "}
                {row.attended
                  ? "Attended " + row.attended
                  : "Registered " + row.registered}
              </p>
            ))
          ) : (
            <p>Register for an activity to start your participation history.</p>
          )}
        </section>
      )}
      {page === "My ID" && (
        <>
          <Credential member={member} />
          {idServices}
        </>
      )}
      {page === "Rewards" && (
        <>
          <section className="panel stack" data-present="rewards-balance">
            <h2>Rewards balance</h2>
            <strong className="reward-points">{points} points</strong>
            <p>
              Simulated, non-transferable and without financial value. Points
              have no effect on rank or membership.
            </p>
            <div className="row filters">
              {completed.length > 0 && <Pill>Volunteer participant</Pill>}
              {completed.length >= 2 && <Pill>Two activities completed</Pill>}
            </div>
            <h3>Recent transactions</h3>
            {data.points
              .filter((entry) => entry.member === member.id)
              .slice()
              .reverse()
              .map((entry, i) => (
                <p key={i}>
                  {entry.date} · {entry.reason} · {entry.points > 0 ? "+" : ""}
                  {entry.points}
                </p>
              ))}
          </section>
          <section className="panel stack">
            <h2>Sponsored benefits</h2>
            {benefits.map((benefit) => {
              const used = vouchers.find(
                (voucher) => voucher.benefit === benefit.id,
              );
              const expired = benefit.expires < todayISO();
              return (
                <article className="activity-item stack" key={benefit.id}>
                  <Pill>Sponsored</Pill>
                  <h3>{benefit.title}</h3>
                  <p>
                    {benefit.sponsor} · {benefit.points} points · Expires{" "}
                    {benefit.expires}
                  </p>
                  {used ? (
                    <p>Redeemed · {used.reference}</p>
                  ) : (
                    <button
                      className="primary"
                      disabled={points < benefit.points || expired}
                      data-present={
                        benefit.id === "kit" ? "redeem-benefit" : undefined
                      }
                      onClick={() =>
                        act(() => {
                          update((current) =>
                            redeemBenefit(current, member.id, benefit.id),
                          );
                          if (benefit.id === "kit")
                            presentationEvent("benefit-redeemed", benefit.id);
                        }, "Fictional voucher redeemed.")
                      }
                    >
                      {expired ? "Expired" : "Redeem demo voucher"}
                    </button>
                  )}
                </article>
              );
            })}
            {sponsorContent("Member benefits")}
            <h3>Redemption history</h3>
            {vouchers.length ? (
              vouchers.map((item) => (
                <p key={item.reference}>
                  {item.date} ·{" "}
                  {benefits.find((b) => b.id === item.benefit)?.title} ·{" "}
                  {item.reference}
                </p>
              ))
            ) : (
              <p>No vouchers redeemed yet.</p>
            )}
          </section>
        </>
      )}
      {page === "Profile" && (
        <section className="panel stack">
          <div className="row">
            <Emblem />
            <h2>Member profile</h2>
            <Pill>Fictional record</Pill>
          </div>
          <dl className="detail-list">
            <dt>Name</dt>
            <dd>{member.name}</dd>
            <dt>Email</dt>
            <dd>{member.email}</dd>
            <dt>Membership number</dt>
            <dd>{member.id}</dd>
            <dt>Organization</dt>
            <dd>
              {districtLabel(member.district)} · Squadron {member.squadron} ·
              Division {member.division}
            </dd>
            <dt>Rank and designation</dt>
            <dd>
              {member.rank} · {member.designation}
            </dd>
          </dl>
          <h3>Membership history</h3>
          <History items={member.history} />
          <h3>Training history</h3>
          {training.length ? (
            training.map((row) => (
              <p key={row.id}>
                {row.date} · {row.title}
              </p>
            ))
          ) : (
            <p>No training recorded.</p>
          )}
          <h3>Participation history</h3>
          {participation.map((row) => (
            <p key={row.activity}>
              {activityTitle(row.activity)} ·{" "}
              {row.attended ? "Attended" : "Registered"}
            </p>
          ))}
          <h3>Documents</h3>
          <Link href={memberHref("My ID")}>Open demonstration ID preview</Link>
          <h3>Notifications and privacy</h3>
          <label className="row">
            <input
              type="checkbox"
              checked={data.preferences[member.id] ?? true}
              onChange={(event) => {
                const checked = event.target.checked;
                update((current) => {
                  const local = engagementOf(current);
                  return {
                    ...current,
                    engagement: {
                      ...local,
                      preferences: {
                        ...local.preferences,
                        [member.id]: checked,
                      },
                    },
                  };
                });
              }}
            />{" "}
            Show activity updates in this browser
          </label>
          {activityNotices.map((row) => (
            <p key={row.activity}>
              {activityTitle(row.activity)} ·{" "}
              {row.attended ? "Attendance confirmed" : "Interest registered"}
            </p>
          ))}
        </section>
      )}
      <nav aria-label="Member navigation" className="member-nav">
        {memberSections.map((label, i) => {
          const Icon = navIcons[i];
          return (
            <Link
              key={label}
              href={memberHref(label)}
              aria-current={page === label ? "page" : undefined}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
