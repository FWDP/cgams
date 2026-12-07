"use client";
import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, ClipboardList, UserRound } from "lucide-react";
import { useDemo, update } from "./store";
import {
  emailValid,
  stages,
  submitApplication,
  type Application,
} from "./model";
import { Brand, Guide, History, Notice, Pill, scenarios } from "./ui";
import { presentationEvent } from "./presentation-events";
import MemberExperience from "./member-experience";
import { districtLabel } from "./districts";
import { useQuery } from "./query";
export default function MemberApp() {
  const query = useQuery();
  return (
    <MemberWorkspace
      key={[
        query.get("present"),
        query.get("ps"),
        query.get("retry"),
        query.get("mode"),
      ].join(":")}
    />
  );
}
function MemberWorkspace() {
  const query = useQuery(),
    state = useDemo();
  const [mode, setMode] = useState<string | null>(null);
  const [input, setInput] = useState(""),
    [code, setCode] = useState(""),
    [step, setStep] = useState(0),
    [error, setError] = useState("");
  const [closed, setClosed] = useState(false),
    [guideStep, setGuideStep] = useState<number | null>(null);
  const guide = Number(query.get("guide") ?? -1);
  const app = state.applications.find(
    (a) => a.code === (code || query.get("code")),
  );
  const member =
    state.members.find((m) => m.id === app?.memberId) || state.members[17];
  const applicant = (mode ?? query.get("mode")) === "applicant";
  const openInvitation = (value: string) => {
    if (!state.applications.some((a) => a.code === value)) {
      setError("Invitation code not found.");
      return;
    }
    setError("");
    setCode(value);
    const url = new URL(location.href);
    url.searchParams.set("code", value);
    history.replaceState(null, "", url);
  };
  const editable = app && !app.rejected && (app.stage === 0 || app.correction);
  function save(patch: Partial<Application>) {
    update((s) => ({
      ...s,
      applications: s.applications.map((a) =>
        a.code === app?.code ? { ...a, ...patch } : a,
      ),
    }));
  }
  return (
    <>
      <header className="sitebar">
        <div className="wrap row spread">
          <Brand />
          <Link className="button" href="/">
            Demo home
          </Link>
        </div>
      </header>
      <main className="member-shell">
        <div className="eyebrow">MOBILE MEMBER APP</div>
        <h1>{applicant ? "Membership application" : "My membership"}</h1>
        <div className="tabs">
          <button
            className={applicant ? "selected" : ""}
            onClick={() => setMode("applicant")}
          >
            <ClipboardList size={16} /> Applicant
          </button>
          <button
            className={!applicant ? "selected" : ""}
            onClick={() => setMode("member")}
          >
            <UserRound size={16} /> Member
          </button>
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {applicant ? (
          <>
            {!app ? (
              <form
                className="panel stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  openInvitation(input.trim().toUpperCase());
                }}
              >
                <h2>Enter your invitation</h2>
                <p>
                  Use a fictional invitation from your squadron. The sample code
                  is <strong>DEMO-2026</strong>.
                </p>
                <label>
                  Invitation code
                  <input
                    required
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="DEMO-2026"
                  />
                </label>
                <button className="primary">Continue</button>
                <button
                  type="button"
                  data-present="application-action"
                  onClick={() => openInvitation("DEMO-2026")}
                >
                  Use Sample Invitation
                </button>
              </form>
            ) : (
              <section className="panel stack">
                <div className="row spread">
                  <code>{app.code}</code>
                  <Pill>
                    {app.rejected
                      ? "Rejected"
                      : app.correction
                        ? "Returned for corrections"
                        : stages[app.stage]}
                  </Pill>
                </div>
                <p>
                  {districtLabel(app.district)} · Squadron {app.squadron} ·
                  Division {app.division}
                </p>
                {editable ? (
                  <form
                    className="stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      try {
                        setError("");
                        if (step === 0 && !emailValid(app.email))
                          throw Error("Use an example.com address.");
                        if (step < 2) {
                          setStep(step + 1);
                          return;
                        }
                        update((s) => submitApplication(s, app));
                        presentationEvent("application-submitted", app.code);
                      } catch (e) {
                        setError((e as Error).message);
                      }
                    }}
                  >
                    <small>Step {step + 1} of 3</small>
                    {step === 0 ? (
                      <>
                        <h2>Personal and contact information</h2>
                        <button
                          type="button"
                          data-present={
                            app.name && app.email
                              ? undefined
                              : "application-action"
                          }
                          onClick={() =>
                            save({
                              name: "Liora Ceravela",
                              email:
                                "applicant-" +
                                app.code.toLowerCase() +
                                "@example.com",
                              classification: "Regular",
                              background:
                                "Fictional community volunteer and logistics assistant.",
                              skills:
                                "Inventory coordination and administrative records.",
                            })
                          }
                        >
                          Fill Sample Data
                        </button>
                        <label>
                          Fictional full name
                          <input
                            required
                            maxLength={100}
                            value={app.name}
                            onChange={(e) => save({ name: e.target.value })}
                          />
                        </label>
                        <label>
                          Email
                          <input
                            type="email"
                            required
                            value={app.email}
                            onChange={(e) => save({ email: e.target.value })}
                            placeholder="applicant@example.com"
                          />
                        </label>
                      </>
                    ) : step === 1 ? (
                      <>
                        <h2>Classification and qualifications</h2>
                        <label>
                          Membership classification
                          <select
                            value={app.classification}
                            onChange={(e) =>
                              save({ classification: e.target.value })
                            }
                          >
                            <option>Regular</option>
                            <option>Specialist</option>
                          </select>
                        </label>
                        <label>
                          Education and professional background
                          <textarea
                            value={app.background}
                            onChange={(e) =>
                              save({ background: e.target.value })
                            }
                          />
                        </label>
                        <label>
                          Skills and qualifications
                          <textarea
                            value={app.skills}
                            onChange={(e) => save({ skills: e.target.value })}
                          />
                        </label>
                      </>
                    ) : (
                      <>
                        <h2>Review and declaration</h2>
                        <p>
                          {app.name} · {app.email} · {app.classification}
                        </p>
                        <label className="row">
                          <input
                            data-present={
                              !app.documents ? "application-action" : undefined
                            }
                            type="checkbox"
                            required
                            checked={app.documents}
                            onChange={(e) =>
                              save({ documents: e.target.checked })
                            }
                          />{" "}
                          I confirm the provisional demo checklist and fictional
                          data declaration.
                        </label>
                      </>
                    )}
                    <div className="row">
                      {step > 0 && (
                        <button type="button" onClick={() => setStep(step - 1)}>
                          Back
                        </button>
                      )}
                      <button
                        className="primary"
                        data-present={
                          (step === 0 && (!app.name || !app.email)) ||
                          (step === 2 && !app.documents)
                            ? undefined
                            : "application-action"
                        }
                      >
                        {step === 2 ? "Submit application" : "Continue"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h2 data-present="application-action">
                      Application status
                    </h2>
                    <p>
                      {app.memberId
                        ? "Your simulated membership has been activated."
                        : app.rejected
                          ? "The reviewer closed this application."
                          : "Follow the review history for updates."}
                    </p>
                    {app.memberId && (
                      <button onClick={() => setMode("member")}>
                        Open membership preview
                      </button>
                    )}
                  </>
                )}
                <h3>Application history</h3>
                <History items={app.history} />
              </section>
            )}
          </>
        ) : (
          <MemberExperience
            key={member.id + query.get("section")}
            member={member}
            section={query.get("section")}
            invitation={app?.memberId ? app.code : undefined}
            idServices={
              <section className="panel stack" data-present="member-services">
                <h2>Identification requests</h2>
                <div className="row">
                  {["Renewal", "Replacement"].map((action) => (
                    <button
                      key={action}
                      onClick={() =>
                        update((s) => ({
                          ...s,
                          members: s.members.map((m) =>
                            m.id === member.id && m.credential
                              ? {
                                  ...m,
                                  credential: {
                                    ...m.credential,
                                    status: action + " requested",
                                  },
                                  history: [
                                    ...m.history,
                                    action + " requested",
                                  ],
                                }
                              : m,
                          ),
                        }))
                      }
                      disabled={!member.credential}
                    >
                      {action}
                    </button>
                  ))}
                </div>
                <p>
                  <BadgeCheck size={16} />{" "}
                  {member.credential?.status ?? "Simulated issuance pending"}
                </p>
                <h3>Training and certificates</h3>
                {[
                  ...(state.records["Training & attendance"] ?? []),
                  ...(state.records["Certificate records"] ?? []),
                ]
                  .filter((r) => r.member === member.id)
                  .map((r) => (
                    <p key={r.id}>
                      {r.title} · {r.date}
                    </p>
                  ))}
              </section>
            }
          />
        )}
      </main>
      <Notice />
      {!closed && scenarios[guide] && (
        <Guide
          index={guide}
          step={Math.max(
            0,
            Math.min(
              guideStep ?? (Number(query.get("step")) || 0),
              scenarios[guide].steps.length - 1,
            ),
          )}
          set={setGuideStep}
          close={() => setClosed(true)}
        />
      )}
    </>
  );
}
