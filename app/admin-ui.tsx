"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  BookOpen,
  Building2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Database,
  House,
  Layers3,
  Menu,
  Package,
  Search,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { useDemo, update } from "./store";
import {
  consolidate,
  advanceTransfer,
  districts,
  emailValid,
  inspectRow,
  moduleNames,
  nextId,
  officers,
  ranks,
  review,
  roles,
  scope,
  stages,
  statuses,
  time,
  type Application,
  type Member,
  type Row,
  type State,
  type Submission,
} from "./model";
import {
  Brand,
  Credential,
  DistrictOptions,
  Empty,
  Guide,
  History,
  Notice,
  Pill,
  scenarios,
} from "./ui";
import { ResetDemoData } from "./presentation";
import { presentationEvent } from "./presentation-events";
import { AttendanceDesk } from "./participation-admin";
import { districtById, districtLabel, districtNotice } from "./districts";
import { useQuery } from "./query";
import { columns, downloadSheet, readSheet } from "./sheets";
const navigation = [
  {
    label: "WORKSPACE",
    items: [
      ["Overview", House],
      ["Organization", Building2],
      ["Activity history", Activity],
      ["Activity attendance", ClipboardCheck],
    ],
  },
  {
    label: "MEMBERSHIP",
    items: [
      ["Roster", UsersRound],
      ["Invitations", ClipboardList],
      ["Applications", ClipboardCheck],
      ["Consolidation", Layers3],
      ["Identification", ShieldCheck],
    ],
  },
  {
    label: "ADMINISTRATION",
    items: [
      ...moduleNames.map((name) => [name, Package] as const),
      ["Reports", Database],
      ["Help & tutorials", BookOpen],
    ],
  },
] as const;
const headings: Record<string, string> = {
  Overview: "National overview",
  Roster: "Roster of Troops",
  Consolidation: "Roster submission center",
  Identification: "Membership identification",
  Organization: "Organizational hierarchy",
  Applications: "Application review",
  Invitations: "Membership invitations",
};
const moduleDescriptions: Record<string, string> = {
  Roster:
    "Find a member by name, ID, or email. Select a name to open the record.",
  Organization:
    "Select a district and squadron to see their subordinate units.",
  Invitations:
    "Create an invitation as a squadron administrator or open an existing applicant view.",
  Applications:
    "Select a submitted application. Its detail panel shows who can perform the next action.",
  Consolidation:
    "Import as a district or squadron administrator. Review and consolidate as national administration.",
  Identification:
    "Select a member to inspect the simulated credential and its status.",
};
const memberBlank = (
  district: number,
  squadron: number,
  division: number,
): Member => ({
  id: "",
  name: "",
  email: "",
  district,
  squadron,
  division,
  rank: ranks[0],
  status: "Active",
  designation: "Member",
  team: "",
  history: [],
});
const report = (state: State, message: string) => ({
  ...state,
  activity: [time() + " · " + message, ...state.activity],
});
const format = (n: number) => n.toLocaleString("en-US");
export default function Admin() {
  const query = useQuery();
  return <AdminWorkspace key={query.toString()} />;
}
function AdminWorkspace() {
  const q = useQuery(),
    state = useDemo();
  const [tabChoice, setTab] = useState(""),
    [roleChoice, setRole] = useState<number | null>(null);
  const [district, setDistrict] = useState(Number(q.get("district")) || 1),
    [squadron, setSquadron] = useState(Number(q.get("squadron")) || 1),
    [division, setDivision] = useState(Number(q.get("division")) || 1);
  const [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [menu, setMenu] = useState(false);
  const [guideChoice, setGuide] = useState<number | null>(null),
    [guideStep, setGuideStep] = useState<number | null>(null);
  const [active, setActive] = useState(q.get("application") ?? ""),
    [member, setMember] = useState<Member | null>(null);
  const tab = tabChoice || q.get("tab") || "Overview";
  const role =
    roleChoice ?? (roles[Number(q.get("role"))] ? Number(q.get("role")) : 0);
  const guide = guideChoice ?? Number(q.get("guide") ?? -1);
  const visible = useMemo(
    () =>
      state.members.filter((m) => scope(role, district, squadron, division, m)),
    [state.members, role, district, squadron, division],
  );
  const apps = state.applications.filter((a) =>
    scope(role, district, squadron, division, a),
  );
  const canEdit = role <= 3;
  const exportAllowed = role <= 3;
  const open = (name: string) => {
    setTab(name);
    setActive("");
    setMember(null);
    setError("");
    setMessage("");
    setMenu(false);
  };
  const run = (action: () => void, success: string) => {
    try {
      action();
      setError("");
      setMessage(success);
    } catch (e) {
      setError((e as Error).message);
      setMessage("");
    }
  };
  const setPersona = (value: number) => {
    setRole(value);
    setMember(null);
    setError("");
    setMessage("");
  };
  const showMember =
    member &&
    (tab === "Roster" || tab === "Identification") &&
    (!member.id || visible.some((m) => m.id === member.id));
  const heading =
    tab === "Overview" && role !== 0
      ? "Organizational overview"
      : (headings[tab] ?? tab);
  return (
    <div className="admin-layout">
      <aside className={"sidebar " + (menu ? "visible" : "")}>
        <Brand />
        <nav>
          {navigation.map((group) => (
            <div key={group.label}>
              <small>{group.label}</small>
              {group.items.map(([label, Icon]) => (
                <button
                  key={label}
                  className={tab === label ? "nav-active" : ""}
                  onClick={() => open(label)}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <Link className="sidebar-home" href="/">
          ← Demo home
        </Link>
      </aside>
      <div className="admin-body">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenu(!menu)}
            aria-label="Toggle navigation"
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumbs">
            <button className="plain" onClick={() => open("Overview")}>
              Management portal
            </button>{" "}
            <ChevronRight size={14} /> {tab}
          </div>
          <label className="persona-select">
            Simulated access
            <select
              aria-label="Simulated persona"
              value={role}
              onChange={(e) => setPersona(+e.target.value)}
            >
              {roles.map((r, i) => (
                <option key={r} value={i}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <Link href="/member" className="button top-link">
            Member app <ArrowRight size={14} />
          </Link>
        </header>
        <main className="workspace">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {role === 0
                  ? "NATIONAL ADMINISTRATION"
                  : roles[role].toUpperCase()}
              </div>
              <h1>{heading}</h1>
              {moduleDescriptions[tab] && <p>{moduleDescriptions[tab]}</p>}
            </div>
            {role >= 1 && role <= 3 && (
              <div className="row filters">
                <select
                  aria-label="District scope"
                  value={district}
                  onChange={(e) => {
                    setDistrict(+e.target.value);
                    setActive("");
                    setMember(null);
                  }}
                >
                  <DistrictOptions />
                </select>
                {role >= 2 && (
                  <select
                    aria-label="Squadron scope"
                    value={squadron}
                    onChange={(e) => {
                      setSquadron(+e.target.value);
                      setMember(null);
                      setActive("");
                    }}
                  >
                    {[1, 2, 3].map((n) => (
                      <option key={n} value={n}>
                        Squadron {n}
                      </option>
                    ))}
                  </select>
                )}
                {role === 3 && (
                  <select
                    aria-label="Division scope"
                    value={division}
                    onChange={(e) => {
                      setDivision(+e.target.value);
                      setMember(null);
                      setActive("");
                    }}
                  >
                    {[1, 2].map((n) => (
                      <option key={n} value={n}>
                        Division {n}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="success">
              {message}
            </p>
          )}
          {tab === "Overview" && (
            <Overview
              state={state}
              visible={visible}
              apps={apps}
              navigate={open}
            />
          )}
          {(tab === "Roster" || tab === "Identification") && (
            <Roster
              key={tab + role + district + squadron + division}
              visible={visible}
              tab={tab}
              exportAllowed={exportAllowed}
              initialSearch={q.get("find") ?? ""}
              open={setMember}
              add={
                canEdit
                  ? () => setMember(memberBlank(district, squadron, division))
                  : undefined
              }
              run={run}
            />
          )}
          {showMember && (
            <MemberPanel
              member={member}
              set={setMember}
              canEdit={canEdit}
              run={run}
            />
          )}
          {tab === "Organization" && (
            <Organization
              visible={visible}
              open={() => open("Leadership assignments")}
              initialDistrict={Number(q.get("browse")) || 0}
              initialSquadron={Number(q.get("unit")) || 0}
            />
          )}
          {tab === "Invitations" && (
            <section className="panel stack">
              <div className="row spread">
                <h2>Invitation register</h2>
                {role === 2 && (
                  <button
                    className="primary"
                    data-present="create-invitation"
                    onClick={() =>
                      run(() => {
                        const code =
                          "DEMO-" +
                          crypto.randomUUID().slice(0, 8).toUpperCase();
                        update((s) =>
                          report(
                            {
                              ...s,
                              applications: [
                                {
                                  code,
                                  district,
                                  squadron,
                                  division,
                                  name: "",
                                  email: "",
                                  classification: "Regular",
                                  background: "",
                                  skills: "",
                                  documents: false,
                                  stage: 0,
                                  correction: false,
                                  rejected: false,
                                  history: [time() + " · Invitation created"],
                                },
                                ...s.applications,
                              ],
                            },
                            code + " created",
                          ),
                        );
                        presentationEvent("invitation-created", code);
                      }, "Invitation created. Share its code with the fictional applicant.")
                    }
                  >
                    {q.has("present")
                      ? "Create Membership Invitation"
                      : "Create invitation"}
                  </button>
                )}
              </div>
              <p>
                Squadron administrators issue invitations for their selected
                unit.
              </p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Organization</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apps.map((a) => (
                      <tr key={a.code}>
                        <td>
                          <code>{a.code}</code>
                        </td>
                        <td>
                          {districtLabel(a.district)} · Squadron {a.squadron}
                        </td>
                        <td>
                          <Pill>
                            {a.rejected
                              ? "Rejected"
                              : a.stage
                                ? "Redeemed"
                                : "Available"}
                          </Pill>
                        </td>
                        <td>
                          <Link href={"/member?mode=applicant&code=" + a.code}>
                            Open applicant view
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {tab === "Applications" && (
            <Applications
              apps={apps}
              role={role}
              active={active}
              setActive={setActive}
              run={run}
            />
          )}
          {tab === "Consolidation" && (
            <Consolidation
              key={role + ":" + district + ":" + squadron}
              state={state}
              role={role}
              district={district}
              squadron={squadron}
              run={run}
              initialSubmission={q.get("submission") ?? ""}
            />
          )}
          {tab === "Activity attendance" && (
            <AttendanceDesk state={state} visible={visible} role={role} />
          )}
          {tab === "Activity history" && (
            <section className="panel">
              <h2>Demonstration activity</h2>
              <History items={[...state.activity].reverse()} />
            </section>
          )}
          {tab === "Reports" && (
            <section className="panel stack">
              <h2>Membership summary</h2>
              <p>{format(visible.length)} members in the current scope.</p>
              <div className="row">
                {statuses.map((s) => (
                  <Pill key={s}>
                    {s} · {format(visible.filter((m) => m.status === s).length)}
                  </Pill>
                ))}
              </div>
              <div className="row">
                <button onClick={() => window.print()}>Print report</button>
                {exportAllowed && (
                  <button
                    onClick={() =>
                      downloadSheet(visible, "cgams-membership-summary").catch(
                        (e) => setError(e.message),
                      )
                    }
                  >
                    Export Excel
                  </button>
                )}
              </div>
            </section>
          )}
          {moduleNames.some((n) => n === tab) && (
            <Module
              key={tab + role + district}
              name={tab}
              state={state}
              role={role}
              district={district}
              visible={visible}
              run={run}
              selected={q.get("record") ?? ""}
              samplePurchase={q.get("sample") === "purchase"}
            />
          )}
          {tab === "Help & tutorials" && (
            <section className="panel stack">
              <h2>Guided workflows</h2>
              <Link className="button primary" href="/?present=full">
                Start Full Presentation
              </Link>
              {scenarios.map((s, i) => (
                <button
                  key={s.title}
                  onClick={() => {
                    setGuide(i);
                    setGuideStep(0);
                  }}
                >
                  {s.title}
                </button>
              ))}
              <hr />
              <h2>Reset demonstration</h2>
              <p>
                Restore the seeded dataset and remove changes in this browser.
              </p>
              <ResetDemoData
                onReset={() => {
                  setMember(null);
                  setActive("");
                  setGuide(-1);
                  setMessage("");
                  setError("");
                }}
              />
            </section>
          )}
        </main>
        <Notice />
      </div>
      {scenarios[guide] && (
        <Guide
          index={guide}
          step={Math.max(
            0,
            Math.min(
              guideStep ?? (Number(q.get("step")) || 0),
              scenarios[guide].steps.length - 1,
            ),
          )}
          set={setGuideStep}
          close={() => setGuide(-1)}
        />
      )}
    </div>
  );
}
function Overview({
  state,
  visible,
  apps,
  navigate,
}: {
  state: State;
  visible: Member[];
  apps: Application[];
  navigate: (tab: string) => void;
}) {
  const districtsInScope = new Set(visible.map((m) => m.district));
  const actions = [
    ["Total members", visible.length, UsersRound, "Roster"],
    [
      "Active members",
      visible.filter((m) => m.status === "Active").length,
      ShieldCheck,
      "Roster",
    ],
    ["Districts in scope", districtsInScope.size, Building2, "Organization"],
    [
      "Pending applications",
      apps.filter((a) => a.stage > 0 && a.stage < 12 && !a.rejected).length,
      ClipboardCheck,
      "Applications",
    ],
  ] as const;
  const groups = districts
    .map((d, i) => ({
      d,
      count: visible.filter((m) => m.district === i + 1).length,
    }))
    .filter((d) => d.count);
  return (
    <>
      <p className="subheading">
        Membership and organizational activity across the current reporting
        scope.
      </p>
      <div className="metric-grid" data-present="national-metrics">
        {actions.map(([label, count, Icon, link]) => (
          <button className="metric" key={label} onClick={() => navigate(link)}>
            <span>
              <Icon size={17} />
              {label}
            </span>
            <strong>{format(count)}</strong>
            <ArrowRight size={15} />
          </button>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="row spread">
            <div>
              <h2>Membership by district</h2>
              <p>Synthetic personnel distribution</p>
            </div>
            <button onClick={() => navigate("Organization")}>
              View hierarchy
            </button>
          </div>
          <p className="district-note">{districtNotice}</p>
          <div className="bars district-bars">
            {groups.map(({ d, count }) => (
              <div key={d}>
                <span>{d}</span>
                <div>
                  <i
                    style={{
                      width:
                        (100 * count) /
                          Math.max(1, ...groups.map((g) => g.count)) +
                        "%",
                    }}
                  />
                </div>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        </section>
        <div className="stack">
          <section className="panel stack">
            <h2>Roster consolidation</h2>
            {["Pending", "Accepted", "Returned"].map((s) => (
              <div className="row spread division-line" key={s}>
                {s}
                <Pill>
                  {
                    state.submissions.filter(
                      (a) => a.state === s && districtsInScope.has(a.district),
                    ).length
                  }
                </Pill>
              </div>
            ))}
            <button onClick={() => navigate("Consolidation")}>
              Open submission center <ArrowRight size={15} />
            </button>
          </section>
          <section className="panel stack">
            <h2>Quick actions</h2>
            {["Roster", "Invitations", "Applications", "Help & tutorials"].map(
              (t) => (
                <button
                  className="plain quick"
                  key={t}
                  onClick={() => navigate(t)}
                >
                  {headings[t] ?? t}
                  <ArrowRight size={15} />
                </button>
              ),
            )}
          </section>
        </div>
      </div>
    </>
  );
}
function Roster({
  visible,
  tab,
  initialSearch,
  exportAllowed,
  open,
  add,
  run,
}: {
  visible: Member[];
  tab: string;
  initialSearch: string;
  exportAllowed: boolean;
  open: (m: Member) => void;
  add?: () => void;
  run: (action: () => void, message: string) => void;
}) {
  const [search, setSearch] = useState(initialSearch),
    [status, setStatus] = useState(""),
    [rank, setRank] = useState(""),
    [district, setDistrict] = useState(0),
    [team, setTeam] = useState(""),
    [page, setPage] = useState(0),
    [sort, setSort] = useState(false),
    [showEmail, setShowEmail] = useState(false);
  const filtered = useMemo(() => {
    const found = visible.filter(
      (m) =>
        (!district || m.district === district) &&
        (!status || m.status === status) &&
        (!rank || m.rank === rank) &&
        (!team || m.team) &&
        [m.name, m.id, m.email].some((v) =>
          v.toLowerCase().includes(search.trim().toLowerCase()),
        ),
    );
    return sort ? found.sort((a, b) => a.name.localeCompare(b.name)) : found;
  }, [visible, district, status, rank, team, search, sort]);
  const max = Math.max(0, Math.ceil(filtered.length / 20) - 1),
    index = Math.min(max, page);
  return (
    <section className="panel stack" data-present="roster-results">
      <div className="row spread">
        <div>
          <h2>
            {tab === "Roster"
              ? "Membership directory"
              : "Identification directory"}
          </h2>
          <p>{format(filtered.length)} records in the current selection</p>
        </div>
        <div className="row">
          {exportAllowed && (
            <button
              onClick={() => {
                downloadSheet(filtered, "cgams-roster").catch((e) =>
                  run(() => {
                    throw e;
                  }, ""),
                );
              }}
            >
              <ArrowDownToLine size={15} /> Export
            </button>
          )}
          {add && tab === "Roster" && (
            <button onClick={add} className="primary">
              Add member
            </button>
          )}
        </div>
      </div>
      <div className="row filters">
        <label className="search">
          <Search size={16} />
          <input
            aria-label="Search members"
            placeholder="Search name, ID, or email"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </label>
        <select
          aria-label="Filter district"
          value={district}
          onChange={(e) => {
            setDistrict(+e.target.value);
            setPage(0);
          }}
        >
          <option value={0}>All districts</option>
          <DistrictOptions />
        </select>
        <select
          aria-label="Filter status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Filter rank"
          value={rank}
          onChange={(e) => {
            setRank(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All ranks</option>
          {ranks.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Filter team"
          value={team}
          onChange={(e) => {
            setTeam(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All affiliations</option>
          <option value="assigned">Team assigned</option>
        </select>
        <label className="row">
          <input
            type="checkbox"
            checked={showEmail}
            onChange={(e) => setShowEmail(e.target.checked)}
          />{" "}
          Email column
        </label>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>
                <button
                  className="plain"
                  onClick={() => {
                    setSort(!sort);
                    setPage(0);
                  }}
                >
                  Member {sort ? "↑" : "↕"}
                </button>
              </th>
              <th>Rank</th>
              <th>Organization</th>
              {showEmail && <th>Email</th>}
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(index * 20, index * 20 + 20).map((m) => (
              <tr key={m.id}>
                <td>
                  <button className="plain text-link" onClick={() => open(m)}>
                    {m.name}
                  </button>
                  <small>{m.id}</small>
                </td>
                <td>{m.rank}</td>
                <td>
                  {districtLabel(m.district)} · SQ {m.squadron} · DIV{" "}
                  {m.division}
                </td>
                {showEmail && <td>{m.email}</td>}
                <td>
                  <Pill>
                    {tab === "Identification"
                      ? (m.credential?.status ?? "Pending issuance")
                      : m.status}
                  </Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && <Empty>No members match these filters.</Empty>}
      <div className="row spread">
        <span>
          Page {index + 1} of {max + 1}
        </span>
        <div className="row">
          <button disabled={!index} onClick={() => setPage(index - 1)}>
            Previous
          </button>
          <button disabled={index === max} onClick={() => setPage(index + 1)}>
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
function MemberPanel({
  member,
  set,
  canEdit,
  run,
}: {
  member: Member;
  set: (m: Member | null) => void;
  canEdit: boolean;
  run: (a: () => void, m: string) => void;
}) {
  return (
    <div className="overlay" onClick={() => set(null)}>
      <section
        className="drawer stack"
        role="dialog"
        aria-modal="true"
        aria-label="Member record"
        onKeyDown={(e) => {
          if (e.key === "Escape") set(null);
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row spread">
          <h2>{member.id ? "Member record" : "Add member"}</h2>
          <button onClick={() => set(null)}>Close</button>
        </div>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => {
              update((s) => {
                if (
                  !emailValid(member.email) ||
                  !member.name.trim() ||
                  s.members.some(
                    (m) =>
                      m.email.toLowerCase() === member.email.toLowerCase() &&
                      m.id !== member.id,
                  )
                )
                  throw Error(
                    "Enter a fictional name and a unique example.com address.",
                  );
                const saved = {
                  ...member,
                  id: member.id || nextId(s.members),
                  name: member.name.trim(),
                  history: [
                    ...member.history,
                    time() + " · Member record saved",
                  ],
                };
                return report(
                  {
                    ...s,
                    members: member.id
                      ? s.members.map((m) => (m.id === member.id ? saved : m))
                      : [...s.members, saved],
                  },
                  saved.id + " saved",
                );
              });
              set(null);
            }, "Member saved.");
          }}
        >
          <label>
            Full name
            <input
              required
              disabled={!canEdit}
              value={member.name}
              onChange={(e) => set({ ...member, name: e.target.value })}
            />
          </label>
          <label>
            Email
            <input
              required
              type="email"
              disabled={!canEdit}
              value={member.email}
              onChange={(e) => set({ ...member, email: e.target.value })}
            />
          </label>
          <div className="row">
            <label>
              Rank
              <select
                disabled={!canEdit}
                value={member.rank}
                onChange={(e) => set({ ...member, rank: e.target.value })}
              >
                {ranks.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select
                disabled={!canEdit}
                value={member.status}
                onChange={(e) => set({ ...member, status: e.target.value })}
              >
                {statuses.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Designation
            <input
              disabled={!canEdit}
              value={member.designation}
              onChange={(e) => set({ ...member, designation: e.target.value })}
            />
          </label>
          {canEdit && <button className="primary">Save member</button>}
        </form>
        {member.id && (
          <>
            <Credential member={member} />
            {canEdit && member.status === "Active" && (
              <button
                onClick={() =>
                  run(() => {
                    const issued = time().slice(0, 10);
                    const expires = new Date();
                    expires.setUTCFullYear(expires.getUTCFullYear() + 2);
                    const credential = {
                      issued,
                      expires: expires.toISOString().slice(0, 10),
                      status: "Issued",
                    };
                    update((s) =>
                      report(
                        {
                          ...s,
                          members: s.members.map((m) =>
                            m.id === member.id
                              ? {
                                  ...m,
                                  credential,
                                  history: [
                                    ...m.history,
                                    time() + " · Simulated credential issuance",
                                  ],
                                }
                              : m,
                          ),
                        },
                        member.id + " demo credential issued",
                      ),
                    );
                    set({
                      ...member,
                      credential,
                      history: [
                        ...member.history,
                        time() + " · Simulated credential issuance",
                      ],
                    });
                  }, "Simulated issuance recorded.")
                }
              >
                {member.credential
                  ? "Reissue demo credential"
                  : "Issue demo credential"}
              </button>
            )}
            <h3>Member history</h3>
            <History items={member.history} />
          </>
        )}
      </section>
    </div>
  );
}
function Organization({
  visible,
  open,
  initialDistrict,
  initialSquadron,
}: {
  visible: Member[];
  initialDistrict: number;
  initialSquadron: number;
  open: () => void;
}) {
  const [district, setDistrict] = useState(initialDistrict),
    [squadron, setSquadron] = useState(initialSquadron);
  const units = visible.filter(
    (m) => m.district === district && (!squadron || m.squadron === squadron),
  );
  return (
    <section className="panel stack" data-present="district-units">
      <h2>National administration</h2>
      <p>{districtNotice}</p>
      <div className="row filters">
        <select
          aria-label="Browse district"
          value={district}
          onChange={(e) => {
            setDistrict(+e.target.value);
            setSquadron(0);
          }}
        >
          <option value="0">Select a district</option>
          {districts.map(
            (d, i) =>
              visible.some((m) => m.district === i + 1) && (
                <option value={i + 1} key={d}>
                  {d}
                </option>
              ),
          )}
        </select>
        {district > 0 && (
          <select
            aria-label="Browse squadron"
            value={squadron}
            onChange={(e) => setSquadron(+e.target.value)}
          >
            <option value="0">All squadrons</option>
            {[1, 2, 3]
              .filter((i) =>
                visible.some(
                  (m) => m.district === district && m.squadron === i,
                ),
              )
              .map((i) => (
                <option key={i} value={i}>
                  Squadron {i}
                </option>
              ))}
          </select>
        )}
      </div>
      {!district ? (
        <div className="unit-grid">
          {districts.map(
            (d, i) =>
              visible.some((m) => m.district === i + 1) && (
                <button key={d} onClick={() => setDistrict(i + 1)}>
                  {d}
                  <ChevronRight size={15} />
                </button>
              ),
          )}
        </div>
      ) : (
        <>
          <h3>
            {districtLabel(district)} · {units.length} members
          </h3>
          <p>
            PCG {districtById(district)?.pcgCode} · PCGA{" "}
            {districtById(district)?.pcgaCode}
          </p>
          {[1, 2, 3]
            .filter((i) => units.some((m) => m.squadron === i))
            .map((i) => (
              <details key={i} open={squadron === i}>
                <summary>
                  Squadron {i} · {units.filter((m) => m.squadron === i).length}{" "}
                  members
                </summary>
                {[1, 2].map((j) => (
                  <p key={j}>
                    Division {j} ·{" "}
                    {
                      units.filter((m) => m.squadron === i && m.division === j)
                        .length
                    }{" "}
                    members
                  </p>
                ))}
              </details>
            ))}
          <button onClick={open}>Open Table of Organization</button>
        </>
      )}
    </section>
  );
}
function Applications({
  apps,
  role,
  active,
  setActive,
  run,
}: {
  apps: Application[];
  role: number;
  active: string;
  setActive: (s: string) => void;
  run: (a: () => void, m: string) => void;
}) {
  const [note, setNote] = useState("");
  const app = apps.find((a) => a.code === active);
  return (
    <div className="dashboard-grid">
      <section className="panel stack">
        <h2>Review queue</h2>
        <p>Provisional workflow. All reviews and approvals are simulated.</p>
        {apps
          .filter((a) => a.stage > 0)
          .map((a) => (
            <button
              className="record-button"
              key={a.code}
              onClick={() => {
                setActive(a.code);
                setNote("");
              }}
            >
              <div>
                <strong>{a.name}</strong>
                <small>
                  {a.code} · {districtLabel(a.district)}
                </small>
              </div>
              <Pill>
                {a.rejected
                  ? "Rejected"
                  : a.correction
                    ? "Corrections requested"
                    : stages[a.stage]}
              </Pill>
            </button>
          ))}
        {!apps.some((a) => a.stage > 0) && (
          <Empty>No submitted applications in this scope.</Empty>
        )}
      </section>
      <section className="panel stack">
        {app ? (
          <>
            <h2>{app.name}</h2>
            <p>
              {app.email} · {app.classification}
            </p>
            <p>
              Document declaration: {app.documents ? "Confirmed" : "Pending"}
            </p>
            {app.background && <p>{app.background}</p>}
            {app.skills && <p>{app.skills}</p>}
            {app.stage < 12 && !app.rejected && !app.correction && (
              <>
                <p>
                  Assigned reviewer:{" "}
                  <strong>{roles[officers[app.stage - 1]]}</strong>
                </p>
                {role === officers[app.stage - 1] && (
                  <>
                    <label>
                      {app.stage === 9
                        ? "Simulated order reference"
                        : "Reviewer comments"}
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </label>
                    {app.stage === 9 && (
                      <button
                        type="button"
                        data-present={note ? undefined : "review-action"}
                        onClick={() => setNote("DEMO-ORDER-" + app.code)}
                      >
                        Use Sample Order Reference
                      </button>
                    )}
                    <div className="row filters">
                      {["advance", "return", "reject"].map((a) => (
                        <button
                          key={a}
                          data-present={
                            a === "advance" && (app.stage !== 9 || note.trim())
                              ? "review-action"
                              : undefined
                          }
                          className={a === "advance" ? "primary" : undefined}
                          onClick={() =>
                            run(() => {
                              update((s) => review(s, app.code, role, a, note));
                              if (a === "advance")
                                presentationEvent(
                                  "review-" + (app.stage + 1),
                                  app.code,
                                );
                              setNote("");
                            }, "Application updated.")
                          }
                        >
                          {a === "advance"
                            ? stages[app.stage + 1]
                            : a === "return"
                              ? "Return for correction"
                              : "Reject"}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
            <h3>History</h3>
            <History items={app.history} />
          </>
        ) : (
          <Empty>
            Select an application to inspect its review history and available
            actions.
          </Empty>
        )}
      </section>
    </div>
  );
}
function Consolidation({
  state,
  role,
  district,
  squadron,
  run,
  initialSubmission,
}: {
  state: State;
  initialSubmission: string;
  role: number;
  district: number;
  squadron: number;
  run: (a: () => void, m: string) => void;
}) {
  const [sheet, setSheet] = useState<string[][]>([]),
    [mapping, setMapping] = useState<number[]>([]),
    [rows, setRows] = useState<Row[]>([]),
    [active, setActive] = useState(initialSubmission),
    [parseError, setParseError] = useState("");
  const [page, setPage] = useState(0);
  const submitter = role === 1 || role === 2;
  const submissions = state.submissions.filter(
    (s) =>
      role === 0 ||
      (s.district === district && (role !== 2 || s.squadron === squadron)),
  );
  const submission = submissions.find((s) => s.id === active);
  const sample = [
    {
      id: "",
      name: "Elina Vistaluz",
      email: "sample-roster@example.com",
      rank: ranks[0],
    },
  ];
  function applyImportedSheet(data: string[][]) {
    if (data.length < 2)
      throw Error("The file needs a header and at least one record.");
    setSheet(data);
    setMapping(
      columns.map((key) =>
        data[0].findIndex(
          (value) => value.trim().toLowerCase() === key.toLowerCase(),
        ),
      ),
    );
    setRows([]);
    setActive("");
    setPage(0);
  }
  async function loadSampleRoster() {
    try {
      setParseError("");
      const response = await fetch("/presentation-roster.xlsx");
      if (!response.ok) throw Error("The sample workbook could not be loaded.");
      const data = await readSheet(
        new File([await response.blob()], "presentation-roster.xlsx"),
      );
      const reference = crypto.randomUUID().slice(0, 8);
      data[1][1] += " (" + reference + ")";
      data[1][2] = "roster-" + reference + "@example.com";
      applyImportedSheet(data);
    } catch (error) {
      setParseError((error as Error).message);
    }
  }
  const displayed = submission?.rows ?? rows;
  const targetDistrict = submission?.district ?? district;
  const targetSquadron = submission?.squadron ?? (role === 2 ? squadron : 1);
  const checked = displayed.map((row) =>
    inspectRow(row, state.members, targetDistrict, targetSquadron),
  );
  const setRow = (i: number, row: Row) => {
    if (!submission) {
      setRows(rows.map((r, n) => (i === n ? row : r)));
      return;
    }
    update((s) => ({
      ...s,
      submissions: s.submissions.map((a) =>
        a.id === active
          ? { ...a, rows: a.rows.map((r, n) => (i === n ? row : r)) }
          : a,
      ),
    }));
  };
  const changeStatus = (status: Submission["state"]) =>
    update((s) =>
      report(
        {
          ...s,
          submissions: s.submissions.map((a) =>
            a.id === active ? { ...a, state: status } : a,
          ),
        },
        active + " " + status.toLowerCase(),
      ),
    );
  return (
    <div className="stack">
      <section className="panel stack">
        <h2>District submissions</h2>
        <p>
          Upload synthetic records only. Files are processed in this browser.
        </p>
        <div className="row filters">
          <button
            onClick={() =>
              downloadSheet(sample, "cgams-synthetic-roster").catch((e) =>
                setParseError(e.message),
              )
            }
          >
            <ArrowDownToLine size={15} /> Download sample Excel
          </button>
          {submitter && (
            <button
              className="primary"
              data-present={
                sheet.length === 0 && !active ? "import-action" : undefined
              }
              onClick={loadSampleRoster}
            >
              Load Sample Roster
            </button>
          )}
          {submitter && (
            <label className="file-label">
              Import District Roster
              <input
                aria-label="Choose roster file"
                type="file"
                accept=".xlsx,.csv"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    setParseError("");
                    const data = await readSheet(file);
                    applyImportedSheet(data);
                  } catch (e) {
                    setParseError((e as Error).message);
                  }
                }}
              />
            </label>
          )}
        </div>
        {parseError && (
          <p className="error" role="alert">
            {parseError}
          </p>
        )}
        {!active && sheet.length > 0 && (
          <>
            <h3>Column mapping</h3>
            <div className="row filters">
              {columns.map((c, i) => (
                <label key={c}>
                  {c}
                  <select
                    value={mapping[i]}
                    onChange={(e) =>
                      setMapping(
                        mapping.map((m, n) => (n === i ? +e.target.value : m)),
                      )
                    }
                  >
                    <option value={-1}>Unmapped</option>
                    {sheet[0].map((h, j) => (
                      <option value={j} key={j}>
                        {h || "Column " + (j + 1)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <button
              data-present={!rows.length ? "import-action" : undefined}
              onClick={() =>
                run(() => {
                  if (
                    mapping.slice(1).some((m) => m < 0) ||
                    new Set(mapping.filter((m) => m >= 0)).size !==
                      mapping.filter((m) => m >= 0).length
                  )
                    throw Error(
                      "Map Name, Email and Rank to distinct columns.",
                    );
                  setRows(
                    sheet
                      .slice(1)
                      .filter((r) => r.some(Boolean))
                      .map((r) => ({
                        id: r[mapping[0]]?.trim() ?? "",
                        name: r[mapping[1]]?.trim() ?? "",
                        email: r[mapping[2]]?.trim() ?? "",
                        rank: r[mapping[3]]?.trim() ?? "",
                      })),
                  );
                  setPage(0);
                }, "Column mapping applied.")
              }
            >
              Preview mapped rows
            </button>
          </>
        )}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Submission</th>
                <th>District</th>
                <th>Records</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.id}>
                  <td>
                    <button
                      className="plain text-link"
                      onClick={() => {
                        setActive(s.id);
                        setPage(0);
                      }}
                    >
                      {s.id}
                    </button>
                  </td>
                  <td>{districts[s.district - 1]}</td>
                  <td>{s.rows.length}</td>
                  <td>
                    <Pill>{s.state}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {displayed.length > 0 && (
        <section className="panel stack">
          <div className="row spread">
            <h2>{submission?.id ?? "Import preview"}</h2>
            {active && (
              <button
                onClick={() => {
                  setActive("");
                  setPage(0);
                }}
              >
                Close submission
              </button>
            )}
          </div>
          <div className="row filters">
            <Pill>
              {checked.filter((r) => !r.invalid && !r.matches.length).length}{" "}
              valid
            </Pill>
            <Pill>{checked.filter((r) => r.invalid).length} invalid</Pill>
            <Pill>
              {checked.filter((r) => r.matches.length).length} potential
              duplicates
            </Pill>
          </div>
          <div className="table-wrap">
            <table className="import-table">
              <thead>
                <tr>
                  <th>Member ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Rank</th>
                  <th>Validation</th>
                  {role === 0 && <th>Resolution</th>}
                </tr>
              </thead>
              <tbody>
                {displayed.slice(page * 15, page * 15 + 15).map((row, j) => {
                  const i = page * 15 + j,
                    { invalid, conflict, matches } = checked[i];
                  const edit =
                    !submission ||
                    (role === 0 && submission.state === "Pending") ||
                    (submitter && submission.state === "Returned");
                  return (
                    <tr key={i}>
                      {(["id", "name", "email", "rank"] as const).map(
                        (field) => (
                          <td key={field}>
                            {edit ? (
                              <input
                                aria-label={field + " row " + (i + 1)}
                                value={row[field]}
                                onChange={(e) =>
                                  setRow(i, {
                                    ...row,
                                    [field]: e.target.value,
                                    resolution: undefined,
                                  })
                                }
                              />
                            ) : (
                              row[field] || "—"
                            )}
                          </td>
                        ),
                      )}
                      <td>
                        <Pill>
                          {invalid
                            ? "Invalid fields"
                            : conflict
                              ? "Conflicting match"
                              : matches.length
                                ? "Potential duplicate"
                                : "Valid"}
                        </Pill>
                      </td>
                      {role === 0 && (
                        <td>
                          <select
                            data-present={
                              submission?.state === "Pending" &&
                              (matches.length || invalid) &&
                              !row.resolution
                                ? "resolve-roster"
                                : undefined
                            }
                            aria-label={"Resolution row " + (i + 1)}
                            disabled={submission?.state !== "Pending"}
                            value={row.resolution ?? ""}
                            onChange={(e) =>
                              setRow(i, {
                                ...row,
                                resolution: e.target.value as Row["resolution"],
                              })
                            }
                          >
                            <option value="">Review</option>
                            <option value="skip">Skip row</option>
                            {!invalid && !conflict && matches.length === 1 && (
                              <option value="update">
                                Update {matches[0].id}
                              </option>
                            )}
                          </select>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {displayed.length > 15 && (
            <div className="row">
              <button disabled={!page} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              <button
                disabled={(page + 1) * 15 >= displayed.length}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
          <div className="row">
            {!submission && submitter && (
              <button
                className="primary"
                data-present="import-action"
                onClick={() =>
                  run(() => {
                    if (checked.some((r) => r.invalid))
                      throw Error("Correct invalid fields before submitting.");
                    const id =
                      "DEMO-RST-" +
                      crypto.randomUUID().slice(0, 8).toUpperCase();
                    update((s) =>
                      report(
                        {
                          ...s,
                          submissions: [
                            {
                              id,
                              district,
                              squadron: targetSquadron,
                              state: "Pending",
                              rows,
                            },
                            ...s.submissions,
                          ],
                        },
                        id + " submitted",
                      ),
                    );
                    presentationEvent("roster-submitted", id);
                    setActive(id);
                    setRows([]);
                    setSheet([]);
                    setPage(0);
                  }, "Roster submitted for national review.")
                }
              >
                Submit roster
              </button>
            )}
            {submission?.state === "Returned" && submitter && (
              <button
                className="primary"
                onClick={() =>
                  run(() => {
                    if (checked.some((r) => r.invalid))
                      throw Error(
                        "Correct invalid fields before resubmitting.",
                      );
                    changeStatus("Pending");
                  }, "Roster resubmitted.")
                }
              >
                Resubmit
              </button>
            )}
            {submission?.state === "Pending" && role === 0 && (
              <>
                <button
                  className="primary"
                  data-present={
                    checked.some(
                      (result, i) =>
                        (result.matches.length || result.invalid) &&
                        !displayed[i].resolution,
                    )
                      ? undefined
                      : "resolve-roster"
                  }
                  onClick={() =>
                    run(() => {
                      update((s) => consolidate(s, active));
                      presentationEvent("roster-accepted", active);
                    }, "Accepted records consolidated.")
                  }
                >
                  Accept and consolidate
                </button>
                <button
                  onClick={() =>
                    run(
                      () => changeStatus("Returned"),
                      "Submission returned to its district.",
                    )
                  }
                >
                  Return submission
                </button>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
function Module({
  name,
  selected,
  samplePurchase,
  state,
  role,
  district,
  visible,
  run,
}: {
  name: string;
  selected: string;
  samplePurchase: boolean;
  state: State;
  role: number;
  district: number;
  visible: Member[];
  run: (a: () => void, m: string) => void;
}) {
  const [adding, setAdding] = useState(samplePurchase);
  const [target, setTarget] = useState(district);
  const movement = name === "Purchases" || name === "Issuances";
  const transfer = name === "Membership transfers";
  const inventory = name === "Inventory";
  const maintenance = name === "Maintenance";
  const election = name === "Elections";
  const leadership = name === "Leadership assignments";
  const orders = (state.records["General Orders"] ?? []).filter(
    (order) => order.district === target && order.status === "Recorded",
  );
  const assets = (state.records["Assets & equipment"] ?? []).filter(
    (record) => record.district === target,
  );
  const canWrite =
    role === 0 ||
    (role === 1 && !leadership) ||
    (role === 6 &&
      [
        "Training & attendance",
        "Certificate records",
        "Skills & qualifications",
      ].includes(name)) ||
    (role === 7 && name === "DRG/QRT registry") ||
    (role === 8 &&
      [
        "Assets & equipment",
        "Inventory",
        "Purchases",
        "Issuances",
        "Maintenance",
      ].includes(name));
  const scoped = (r: {
    district: number;
    destination?: { district: number };
  }) =>
    role !== 1 ||
    r.district === district ||
    (transfer && r.destination?.district === district);
  const records = (state.records[name] ?? []).filter(scoped);
  const selectedRecord = records.find((record) => record.id === selected);
  const teamMembers =
    selectedRecord && name === "DRG/QRT registry"
      ? visible.filter((member) => member.team === selectedRecord.title)
      : [];
  const teamMemberIds = new Set(teamMembers.map((member) => member.id));
  const teamQualifications = [
    ...(state.records["Training & attendance"] ?? []),
    ...(state.records["Skills & qualifications"] ?? []),
  ].filter((record) => record.member && teamMemberIds.has(record.member));
  const today = time().slice(0, 10);
  const incumbents = new Set(
    [...records]
      .filter((record) => record.date <= today)
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter(
        (record, index, sorted) =>
          sorted.findIndex(
            (other) =>
              other.district === record.district &&
              other.title.toLowerCase() === record.title.toLowerCase(),
          ) === index,
      )
      .map((record) => record.id),
  );
  function processElection(id: string) {
    run(
      () =>
        update((s) => {
          const elections = s.records.Elections ?? [];
          const result = elections.find((entry) => entry.id === id);
          if (!result || !result.member)
            throw Error("A recorded candidate is required.");
          if (
            result.status === "Result recorded" &&
            (role === 0 || (role === 1 && result.district === district))
          ) {
            return report(
              {
                ...s,
                records: {
                  ...s.records,
                  Elections: elections.map((entry) =>
                    entry.id === id ? { ...entry, status: "Endorsed" } : entry,
                  ),
                },
              },
              result.title + " · Simulated endorsement",
            );
          }
          if (result.status !== "Endorsed" || role !== 0)
            throw Error(
              "National administration must record the endorsed order.",
            );
          const order = {
            id: "ELECTION-ORDER-" + id,
            title: "DEMO-ORDER-" + id.slice(0, 8).toUpperCase(),
            details: "Simulated election appointment · " + result.title,
            date: today,
            district: result.district,
            member: result.member,
            related: id,
            status: "Recorded",
          };
          return report(
            {
              ...s,
              records: {
                ...s.records,
                Elections: elections.map((entry) =>
                  entry.id === id
                    ? { ...entry, status: "Order recorded" }
                    : entry,
                ),
                "General Orders": [
                  order,
                  ...(s.records["General Orders"] ?? []),
                ],
              },
            },
            order.title + " · Recorded",
          );
        }),
      "Simulated election record updated.",
    );
  }
  const stock = (state.records.Inventory ?? []).filter(
    (r) => r.district === target,
  );
  return (
    <section className="panel stack">
      <div className="row spread">
        <div>
          <h2>
            {name === "Leadership assignments" ? "Table of Organization" : name}
          </h2>
          <p>Synthetic administrative records · {records.length} in scope</p>
        </div>
        {canWrite && (
          <button className="primary" onClick={() => setAdding(!adding)}>
            {adding ? "Close form" : "Add record"}
          </button>
        )}
      </div>
      {adding && canWrite && (
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget),
              title = String(data.get("title") ?? "").trim(),
              details = String(data.get("details") ?? "").trim(),
              date = String(data.get("date") ?? ""),
              member = String(data.get("member") ?? "").trim(),
              quantity = Number(data.get("quantity") ?? 0),
              stockId = String(data.get("stock") ?? ""),
              related = String(data.get("related") ?? ""),
              destinationSquadron = Number(
                data.get("destinationSquadron") ?? 1,
              ),
              destinationDivision = Number(
                data.get("destinationDivision") ?? 1,
              );
            run(() => {
              update((s) => {
                let items = s.records.Inventory ?? [];
                if (!title || !date) throw Error("Enter a title and date.");
                if (member && !visible.some((m) => m.id === member))
                  throw Error("Enter a member ID from your current scope.");
                if (
                  (movement || inventory) &&
                  (!Number.isSafeInteger(quantity) || quantity < 1)
                )
                  throw Error("Quantity must be a positive whole number.");
                if (movement) {
                  const item = items.find(
                    (r) => r.id === stockId && r.district === target,
                  );
                  if (!item) throw Error("Select a stock item.");
                  const next =
                    (item.quantity ?? 0) +
                    (name === "Purchases" ? quantity : -quantity);
                  if (next < 0) throw Error("Insufficient stock.");
                  items = items.map((r) =>
                    r.id === stockId ? { ...r, quantity: next } : r,
                  );
                }
                const source = transfer
                  ? s.members.find((m) => m.id === member)
                  : undefined;
                if (transfer && !source)
                  throw Error("Enter an existing permanent member ID.");
                if (
                  source &&
                  source.district === target &&
                  source.squadron === destinationSquadron &&
                  source.division === destinationDivision
                ) {
                  throw Error("Choose a different organizational assignment.");
                }
                if (
                  source &&
                  (s.records[name] ?? []).some(
                    (record) =>
                      record.member === member &&
                      record.destination &&
                      record.status !== "Approved",
                  )
                ) {
                  throw Error(
                    "This member already has an open transfer request.",
                  );
                }
                if (
                  maintenance &&
                  !assets.some((asset) => asset.id === related)
                )
                  throw Error("Choose an asset in the selected district.");
                const appointment = leadership
                  ? orders.find(
                      (order) =>
                        order.id === related &&
                        !order.id.startsWith("MEMBERSHIP-ORDER-"),
                    )
                  : undefined;
                if (
                  leadership &&
                  (!member ||
                    !appointment ||
                    (appointment.member && appointment.member !== member))
                ) {
                  throw Error(
                    "Select a recorded appointment order and its associated member.",
                  );
                }
                const record = {
                  id: crypto.randomUUID(),
                  title,
                  details,
                  date,
                  district: source?.district ?? target,
                  member,
                  related: maintenance
                    ? related
                    : movement
                      ? stockId
                      : undefined,
                  source: source
                    ? {
                        district: source.district,
                        squadron: source.squadron,
                        division: source.division,
                      }
                    : undefined,
                  destination: transfer
                    ? {
                        district: target,
                        squadron: destinationSquadron,
                        division: destinationDivision,
                      }
                    : undefined,
                  quantity: movement || inventory ? quantity : undefined,
                  status: transfer
                    ? "Requested"
                    : election
                      ? "Result recorded"
                      : name === "Leadership assignments"
                        ? date > time().slice(0, 10)
                          ? "Scheduled"
                          : "Effective"
                        : "Recorded",
                };
                return report(
                  {
                    ...s,
                    records: {
                      ...s.records,
                      Inventory: items,
                      [name]: [record, ...(s.records[name] ?? [])],
                    },
                  },
                  name + " · " + title,
                );
              });
              if (name === "Purchases") presentationEvent("purchase-saved");
              setAdding(false);
            }, "Record saved.");
          }}
        >
          <label>
            {name === "Elections"
              ? "Election and fictional result"
              : name === "General Orders"
                ? "Simulated order reference"
                : "Title"}
            <input
              name="title"
              required
              maxLength={120}
              defaultValue={
                samplePurchase ? "Presentation stock purchase" : undefined
              }
            />
          </label>
          <label>
            {name === "Leadership assignments"
              ? "Effective date"
              : "Record date"}
            <input
              name="date"
              type="date"
              required
              defaultValue={time().slice(0, 10)}
            />
          </label>
          <label>
            {transfer ? "Destination district" : "District"}
            <select
              disabled={role === 1 && !transfer}
              value={target}
              onChange={(e) => setTarget(+e.target.value)}
            >
              <DistrictOptions />
            </select>
          </label>
          <label>
            Permanent member ID
            <input
              name="member"
              required={transfer || election || leadership}
              placeholder="DEMO-MEMBER-000001"
            />
          </label>
          {transfer && (
            <>
              <label>
                Destination squadron
                <select name="destinationSquadron">
                  {[1, 2, 3].map((unit) => (
                    <option key={unit}>{unit}</option>
                  ))}
                </select>
              </label>
              <label>
                Destination division
                <select name="destinationDivision">
                  {[1, 2].map((unit) => (
                    <option key={unit}>{unit}</option>
                  ))}
                </select>
              </label>
              <label className="row">
                <input type="checkbox" required /> Provisional transfer
                checklist completed
              </label>
            </>
          )}
          {leadership && (
            <label>
              Recorded appointment order
              <select name="related" required>
                <option value="">Select order</option>
                {orders
                  .filter((order) => !order.id.startsWith("MEMBERSHIP-ORDER-"))
                  .map((order) => (
                    <option key={order.id} value={order.id}>
                      {order.title}
                    </option>
                  ))}
              </select>
            </label>
          )}
          {maintenance && (
            <label>
              Asset
              <select name="related" required>
                <option value="">Select asset</option>
                {assets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          {movement && (
            <label>
              Stock item
              <select
                name="stock"
                required
                defaultValue={samplePurchase ? "SEED-6-0" : undefined}
              >
                <option value="">Select item</option>
                {stock.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.quantity} available)
                  </option>
                ))}
              </select>
            </label>
          )}
          {(movement || inventory) && (
            <label>
              Quantity
              <input
                type="number"
                name="quantity"
                required
                min={1}
                step={1}
                defaultValue={samplePurchase ? 2 : undefined}
              />
            </label>
          )}
          <label className="full">
            {name === "Leadership assignments"
              ? "Appointment reference and position"
              : name === "Maintenance"
                ? "Asset reference and maintenance details"
                : "Details"}
            <textarea
              name="details"
              required
              defaultValue={
                samplePurchase
                  ? "Received two units for the fictional District 01 inventory."
                  : undefined
              }
            />
          </label>
          <button
            className="primary"
            data-present={samplePurchase ? "sample-purchase" : undefined}
          >
            Save record
          </button>
        </form>
      )}
      {selectedRecord && name === "DRG/QRT registry" && (
        <section className="panel stack" data-present="team-roster">
          <h3>
            {selectedRecord.title} · {teamMembers.length} assigned members
          </h3>
          <p>{selectedRecord.details}</p>
          <ul>
            {teamMembers.slice(0, 8).map((member) => (
              <li key={member.id}>
                {member.name} · {member.rank}
              </li>
            ))}
          </ul>
          <p>Training and qualifications</p>
          <ul>
            {teamQualifications.map((record) => (
              <li key={record.id}>
                {record.title} · {record.details}
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Record</th>
              <th>District</th>
              <th>Date</th>
              <th>{inventory ? "On hand" : "Status"}</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr
                key={r.id}
                data-present={r.id === selected ? "selected-record" : undefined}
              >
                <td>
                  <strong>{r.title}</strong>
                  <small>
                    {r.details}
                    {r.member ? " · " + r.member : ""}
                  </small>
                  {r.destination && (
                    <small>
                      To {districtLabel(r.destination.district)} · Squadron{" "}
                      {r.destination.squadron} · Division{" "}
                      {r.destination.division}
                    </small>
                  )}
                  {election &&
                    ((r.status === "Result recorded" &&
                      (role === 0 || role === 1)) ||
                      (r.status === "Endorsed" && role === 0)) && (
                      <button onClick={() => processElection(r.id)}>
                        {r.status === "Endorsed"
                          ? "Record simulated order"
                          : "Endorse result"}
                      </button>
                    )}
                  {name === "General Orders" && (
                    <details open={r.id === selected ? true : undefined}>
                      <summary>Preview simulated order</summary>
                      <p>
                        <strong>
                          SIMULATED RECORD — NOT AN OFFICIAL ORDER
                        </strong>
                      </p>
                      <p>
                        {r.title} · {r.date} · {districts[r.district - 1]}
                      </p>
                      <p>{r.details}</p>
                    </details>
                  )}
                  {name === "Assets & equipment" && (
                    <details open={r.id === selected ? true : undefined}>
                      <summary>Maintenance history</summary>
                      {(state.records.Maintenance ?? [])
                        .filter((entry) => entry.related === r.id)
                        .map((entry) => (
                          <p key={entry.id}>
                            {entry.date} · {entry.title} · {entry.details}
                          </p>
                        ))}
                    </details>
                  )}
                  {transfer &&
                    r.destination &&
                    r.status !== "Approved" &&
                    (role === 0 ||
                      (role === 1 &&
                        ((r.status === "Requested" &&
                          r.district === district) ||
                          (r.status === "Endorsed" &&
                            r.destination.district === district)))) && (
                      <button
                        onClick={() =>
                          run(
                            () =>
                              update((s) =>
                                advanceTransfer(s, r.id, role, district),
                              ),
                            "Transfer updated.",
                          )
                        }
                      >
                        {r.status === "Requested"
                          ? "Endorse"
                          : r.status === "Endorsed"
                            ? "Acknowledge receipt"
                            : "Approve transfer"}
                      </button>
                    )}
                </td>
                <td>{districts[r.district - 1]}</td>
                <td>{r.date}</td>
                <td>
                  {inventory ? (
                    r.quantity
                  ) : (
                    <Pill>
                      {name === "Leadership assignments"
                        ? r.date > time().slice(0, 10)
                          ? "Scheduled"
                          : incumbents.has(r.id)
                            ? "Incumbent"
                            : "Historical"
                        : (r.status ?? "Recorded")}
                    </Pill>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!records.length && <Empty>No records in this scope.</Empty>}
    </section>
  );
}
