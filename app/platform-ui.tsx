"use client";
import Link from "next/link";
import { useState } from "react";
import { engagementOf, placements, type Campaign } from "./engagement";
import { pesos, sponsorshipPlans } from "./sponsorship";
import { update, useDemo } from "./store";
import { Brand, Notice, Pill } from "./ui";

export default function PlatformPortal() {
  const [operator, setOperator] = useState(false);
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
        {operator ? (
          <OperatorDashboard exit={() => setOperator(false)} />
        ) : (
          <section className="panel stack">
            <div className="eyebrow">SEPARATE COMMERCIAL DEMONSTRATION</div>
            <h1>Platform sustainability demo</h1>
            <p>
              Use the Platform Operator persona to view fictional technology
              funding and manage sample placements. This is simulated role
              selection.
            </p>
            <button
              className="primary"
              data-present="operator-access"
              onClick={() => setOperator(true)}
            >
              Enter as Platform Operator
            </button>
          </section>
        )}
      </main>
      <Notice />
    </>
  );
}
function OperatorDashboard({ exit }: { exit: () => void }) {
  const data = engagementOf(useDemo());
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState("");
  const active = sponsorshipPlans.filter((plan) => plan.status === "Active");
  const collected = sponsorshipPlans.reduce(
    (sum, plan) => sum + plan.collected,
    0,
  );
  const advertising = 6500;
  const hosting = 18000,
    maintenance = 12000,
    other = 3500;
  const recovered = Math.min(
    data.assumptions.developmentCost,
    Math.round(
      ((collected + advertising) * data.assumptions.revenueShare) / 100,
    ),
  );
  function editCampaign(transform: (campaigns: Campaign[]) => Campaign[]) {
    update((state) => {
      const current = engagementOf(state);
      return {
        ...state,
        engagement: { ...current, campaigns: transform(current.campaigns) },
      };
    });
  }
  return (
    <>
      <div className="row spread filters">
        <div>
          <div className="eyebrow">SIMULATED PLATFORM OPERATOR</div>
          <h1>Platform sustainability</h1>
        </div>
        <button onClick={exit}>Exit operator role</button>
      </div>
      <p>
        Fictional figures for discussion. They do not represent agreements or
        actual financial results.
      </p>
      <section className="panel stack" data-present="operator-dashboard">
        <h2>Funding and operating costs</h2>
        <dl className="detail-list">
          <dt>Initial technology funding</dt>
          <dd>{pesos(100000)}</dd>
          <dt>Active sponsors</dt>
          <dd>{new Set(active.map((plan) => plan.sponsor)).size}</dd>
          <dt>Funded subscriptions</dt>
          <dd>{active.reduce((sum, plan) => sum + plan.members, 0)}</dd>
          <dt>Active monthly sponsorship commitments / MRR</dt>
          <dd>{pesos(active.reduce((sum, plan) => sum + plan.monthly, 0))}</dd>
          <dt>Collected sponsorship revenue</dt>
          <dd>{pesos(collected)}</dd>
          <dt>Simulated advertising revenue</dt>
          <dd>{pesos(advertising)}</dd>
          <dt>Hosting expenses</dt>
          <dd>{pesos(hosting)}</dd>
          <dt>Maintenance expenses</dt>
          <dd>{pesos(maintenance)}</dd>
          <dt>Total technology operating expenses</dt>
          <dd>{pesos(hosting + maintenance + other)}</dd>
          <dt>Assumed approved development cost</dt>
          <dd>{pesos(data.assumptions.developmentCost)}</dd>
          <dt>Development cost recovered</dt>
          <dd>{pesos(recovered)}</dd>
          <dt>Outstanding development cost</dt>
          <dd>{pesos(data.assumptions.developmentCost - recovered)}</dd>
        </dl>
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const developmentCost = Number(form.get("cost")),
              revenueShare = Number(form.get("share"));
            if (
              !Number.isFinite(developmentCost) ||
              developmentCost < 0 ||
              !Number.isFinite(revenueShare) ||
              revenueShare < 0 ||
              revenueShare > 100
            )
              return;
            update((state) => ({
              ...state,
              engagement: {
                ...engagementOf(state),
                assumptions: { developmentCost, revenueShare },
              },
            }));
            setNotice("Recovery assumptions saved.");
          }}
        >
          <label>
            Development cost (PHP)
            <input
              name="cost"
              type="number"
              min={0}
              max={100000000}
              defaultValue={data.assumptions.developmentCost}
              required
            />
          </label>
          <label>
            Revenue share towards recovery (%)
            <input
              name="share"
              type="number"
              min={0}
              max={100}
              defaultValue={data.assumptions.revenueShare}
              required
            />
          </label>
          <button className="primary">Save assumptions</button>
        </form>
      </section>
      <section className="panel stack">
        <h2>Sponsored content</h2>
        <p>
          Simulated placements for institutional review. Metrics shown are
          fictional aggregates.
        </p>
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            const formElement = event.currentTarget;
            const form = new FormData(formElement);
            const title = String(form.get("title")).trim(),
              sponsor = String(form.get("sponsor")).trim(),
              copy = String(form.get("copy")).trim(),
              placement = placements.find(
                (item) => item === form.get("placement"),
              ),
              from = String(form.get("from")),
              until = String(form.get("until"));
            if (
              !title ||
              !sponsor ||
              !copy ||
              !placement ||
              !from ||
              !until ||
              from > until
            ) {
              setNotice(
                "Enter valid fictional campaign details and a date range.",
              );
              return;
            }
            editCampaign((records) => [
              ...records,
              {
                id: crypto.randomUUID(),
                title,
                sponsor,
                copy,
                placement,
                from,
                until,
                paused: false,
                impressions: 0,
                engagement: 0,
              },
            ]);
            formElement.reset();
            setNotice("Sample campaign created.");
          }}
        >
          <label>
            Campaign name
            <input name="title" maxLength={90} required />
          </label>
          <label>
            Fictional sponsor
            <input name="sponsor" maxLength={90} required />
          </label>
          <label>
            Approved demo placement
            <select name="placement">
              {placements.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Starts
            <input name="from" type="date" required />
          </label>
          <label>
            Ends
            <input name="until" type="date" required />
          </label>
          <label>
            Sponsored message
            <textarea name="copy" maxLength={240} required />
          </label>
          <button className="primary">Create campaign</button>
        </form>
        {data.campaigns.map((campaign) => (
          <article className="activity-item stack" key={campaign.id}>
            <h3>{campaign.title}</h3>
            <p>
              {campaign.placement} · {campaign.from} to {campaign.until} ·{" "}
              {campaign.paused ? "Paused" : "Enabled"}
            </p>
            <p>
              {campaign.impressions} fictional impressions ·{" "}
              {campaign.engagement} fictional engagements
            </p>
            <div className="row filters">
              <button
                onClick={() =>
                  setPreview(preview === campaign.id ? "" : campaign.id)
                }
              >
                Preview advertisement
              </button>
              <button
                onClick={() =>
                  editCampaign((records) =>
                    records.map((item) =>
                      item.id === campaign.id
                        ? { ...item, paused: !item.paused }
                        : item,
                    ),
                  )
                }
              >
                {campaign.paused ? "Resume campaign" : "Pause campaign"}
              </button>
            </div>
            {preview === campaign.id && (
              <div className="member-sponsor stack">
                <Pill>Sponsored</Pill>
                <strong>{campaign.sponsor}</strong>
                <p>{campaign.copy}</p>
              </div>
            )}
          </article>
        ))}
      </section>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
    </>
  );
}
