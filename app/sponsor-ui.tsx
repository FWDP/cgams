"use client";
import Link from "next/link";
import { useState } from "react";
import { districtLabel } from "./districts";
import { pesos, sponsorshipPlans } from "./sponsorship";
import { Brand, Notice, Pill } from "./ui";

export default function SponsorPortal() {
  const [selected, setSelected] = useState<string>(sponsorshipPlans[0].sponsor);
  const plans = sponsorshipPlans.filter((plan) => plan.sponsor === selected);
  const active = plans.filter((plan) => plan.status === "Active");
  return (
    <>
      <header className="sitebar">
        <div className="wrap row spread">
          <Brand />
          <Link className="button" href="/">
            Return to Demo Hub
          </Link>
        </div>
      </header>
      <main className="wrap v2-workspace stack">
        <div className="eyebrow">SIMULATED SPONSOR REPRESENTATIVE</div>
        <h1>Sponsor Portal</h1>
        <p>Explore fictional technology sponsorship and aggregate coverage.</p>
        <section className="panel stack" data-present="sponsor-impact">
          <label>
            Sponsor profile
            <select
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
            >
              {[...new Set(sponsorshipPlans.map((plan) => plan.sponsor))].map(
                (name) => (
                  <option key={name}>{name}</option>
                ),
              )}
            </select>
          </label>
          <h2>{selected}</h2>
          <dl className="detail-list">
            <dt>Funded members</dt>
            <dd>{active.reduce((n, plan) => n + plan.members, 0)}</dd>
            <dt>Active commitments per month</dt>
            <dd>{pesos(active.reduce((n, plan) => n + plan.monthly, 0))}</dd>
            <dt>Districts covered</dt>
            <dd>
              {
                [...new Set(active.flatMap((plan) => [...plan.districts]))]
                  .length
              }
            </dd>
          </dl>
        </section>
        <section className="panel stack">
          <h2>Campaigns, coverage and history</h2>
          {plans.map((plan, i) => (
            <article className="activity-item stack" key={plan.campaign}>
              <div className="row spread filters">
                <h3>{plan.campaign}</h3>
                <Pill>{plan.status}</Pill>
              </div>
              <p>
                {plan.model} · {plan.members} funded members ·{" "}
                {pesos(plan.monthly)} per month
              </p>
              <p>
                {plan.from} to {plan.until} · Renewal {plan.renewal}
              </p>
              <p>
                {plan.districts.map(districtLabel).join(" · ") ||
                  "Shared platform infrastructure"}
              </p>
              <details data-present={i === 0 ? "sponsor-report" : undefined}>
                <summary>View fictional invoice and impact report</summary>
                <p>
                  Sample invoice · {pesos(plan.monthly)} monthly · Demonstration
                  only
                </p>
                <p>
                  Fictional receipts recorded: {pesos(plan.collected)}. The
                  coverage figures are aggregate plan estimates.
                </p>
              </details>
            </article>
          ))}
        </section>
        <p>
          All sponsors and commitments shown here are fictional. Membership
          eligibility is independent of funding.
        </p>
      </main>
      <Notice />
    </>
  );
}
