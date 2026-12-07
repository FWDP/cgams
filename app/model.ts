import type { EngagementState } from "./engagement";
export const roles = [
  "National administrator",
  "District administrator",
  "Squadron administrator",
  "Division administrator",
  "PCG reviewing officer",
  "PCG approving officer",
  "Training administrator",
  "DRG/QRT administrator",
  "Inventory administrator",
] as const;
export const stages = [
  "Draft",
  "Submitted",
  "Squadron review",
  "Documents verified",
  "Orientation recorded",
  "Indoctrination recorded",
  "District processing",
  "PCG vetting",
  "Endorsed",
  "Authorized approval",
  "General Order recorded",
  "Oath recorded",
  "Active",
] as const;
export const officers = [2, 2, 2, 2, 1, 4, 4, 5, 5, 2, 2];
export { districts } from "./districts";
export const ranks = [
  "Auxiliarist",
  "Auxiliary Ensign",
  "Auxiliary Lieutenant",
  "Auxiliary Commander",
];
export const statuses = ["Active", "Inactive", "On leave"];
export type Member = {
  id: string;
  name: string;
  email: string;
  district: number;
  squadron: number;
  division: number;
  rank: string;
  status: string;
  designation: string;
  team: string;
  history: string[];
  credential?: { issued: string; expires: string; status: string };
};
export type Application = {
  code: string;
  district: number;
  squadron: number;
  division: number;
  name: string;
  email: string;
  classification: string;
  background: string;
  skills: string;
  documents: boolean;
  stage: number;
  correction: boolean;
  rejected: boolean;
  history: string[];
  memberId?: string;
};
export type Row = {
  id: string;
  name: string;
  email: string;
  rank: string;
  resolution?: "skip" | "update";
};
export type Submission = {
  id: string;
  district: number;
  squadron: number;
  state: "Pending" | "Returned" | "Accepted";
  rows: Row[];
};
export type RecordItem = {
  id: string;
  title: string;
  details: string;
  date: string;
  district: number;
  member?: string;
  quantity?: number;
  status?: string;
  related?: string;
  destination?: { district: number; squadron: number; division: number };
  source?: { district: number; squadron: number; division: number };
};
export type State = {
  version: 1;
  members: Member[];
  applications: Application[];
  submissions: Submission[];
  records: Record<string, RecordItem[]>;
  activity: string[];
  engagement?: EngagementState;
};
export const moduleNames = [
  "Training & attendance",
  "Certificate records",
  "Membership transfers",
  "DRG/QRT registry",
  "Skills & qualifications",
  "Assets & equipment",
  "Inventory",
  "Purchases",
  "Issuances",
  "Maintenance",
  "Leadership assignments",
  "Elections",
  "General Orders",
] as const;
export const time = () => new Date().toISOString();
export const memberId = (n: number) =>
  "DEMO-MEMBER-" + String(n).padStart(6, "0");
export const scope = (
  role: number,
  district: number,
  squadron: number,
  division: number,
  item: { district: number; squadron: number; division: number },
) =>
  role === 1
    ? item.district === district
    : role === 2
      ? item.district === district && item.squadron === squadron
      : role === 3
        ? item.district === district &&
          item.squadron === squadron &&
          item.division === division
        : true;
export function seed(): State {
  const first = [
    "Mira",
    "Tomas",
    "Elina",
    "Nico",
    "Liora",
    "Amado",
    "Siena",
    "Rafael",
    "Ari",
    "Dara",
    "Ivo",
    "Rina",
    "Milo",
    "Nara",
    "Lino",
    "Vera",
    "Lea",
  ];
  const last = [
    "Maravela",
    "Daluyon",
    "Solavera",
    "Navaluna",
    "Talisera",
    "Balaring",
    "Luntaya",
    "Salindao",
    "Alonera",
    "Vistaluz",
    "Serevalo",
    "Montevela",
    "Delamar",
  ];
  const members = Array.from({ length: 5000 }, (_, i): Member => ({
    id: memberId(i + 1),
    name:
      first[i % 17] +
      " " +
      String.fromCharCode(65 + (Math.floor(i / 221) % 26)) +
      ". " +
      last[Math.floor(i / 17) % 13],
    email: "member" + (i + 1) + "@example.com",
    district: (i % 17) + 1,
    squadron: (Math.floor(i / 17) % 3) + 1,
    division: (Math.floor(i / 51) % 2) + 1,
    rank: ranks[Math.floor(i / 17) % 4],
    status: i % 23 === 0 ? "On leave" : i % 19 === 0 ? "Inactive" : "Active",
    designation: i % 15 === 0 ? "Unit coordinator" : "Member",
    team: i % 11 === 0 ? "Demo team " + ((i % 17) + 1) : "",
    history: [],
    ...(i === 17
      ? {
          credential: {
            issued: "2026-01-01",
            expires: "2028-01-01",
            status: "Issued",
          },
        }
      : {}),
  }));
  const app = (code: string, district: number, stage: number): Application => ({
    code,
    district,
    squadron: 1,
    division: 1,
    name: stage ? "Siena Maravela" : "",
    email: stage ? "applicant@example.com" : "",
    classification: "Regular",
    background: "",
    skills: "",
    documents: stage > 0,
    stage,
    correction: false,
    rejected: false,
    history: [],
  });
  const records = Object.fromEntries(
    moduleNames.map((name, i) => [
      name,
      Array.from({ length: 4 }, (_, j) => ({
        id: "SEED-" + i + "-" + j,
        title:
          name === "Inventory" ? "Demo stock " + (j + 1) : name + " " + (j + 1),
        details: "Synthetic administrative record",
        date: "2026-09-15",
        district: j + 1,
        quantity: name === "Inventory" ? 24 : undefined,
        status: "Recorded",
        member: members[j].id,
      })),
    ]),
  );
  return {
    version: 1,
    members,
    applications: [app("DEMO-2026", 1, 0), app("DEMO-REVIEW", 1, 1)],
    submissions: [
      {
        id: "DEMO-RST-001",
        district: 1,
        squadron: 1,
        state: "Pending",
        rows: [
          {
            id: "",
            name: "Ari Solavera",
            email: "import1@example.com",
            rank: ranks[0],
          },
        ],
      },
      {
        id: "DEMO-RST-002",
        district: 2,
        squadron: 1,
        state: "Pending",
        rows: [
          {
            id: members[1].id,
            name: members[1].name,
            email: members[1].email,
            rank: ranks[1],
          },
        ],
      },
      {
        id: "DEMO-RST-003",
        district: 3,
        squadron: 1,
        state: "Pending",
        rows: [{ id: "", name: "", email: "invalid", rank: ranks[0] }],
      },
    ],
    records,
    activity: [],
  };
}
export const emailValid = (email: string) =>
  /^[^\s@]+@example\.com$/i.test(email);
export const nextId = (members: Member[]) =>
  memberId(
    members.reduce(
      (highest, m) => Math.max(highest, Number(m.id.split("-").at(-1)) || 0),
      0,
    ) + 1,
  );
export function submitApplication(state: State, app: Application): State {
  const current = state.applications.find((a) => a.code === app.code);
  if (
    !current ||
    current.rejected ||
    (!current.correction && current.stage !== 0) ||
    !app.name.trim() ||
    !emailValid(app.email) ||
    !app.documents
  )
    throw Error(
      "Enter a fictional name and example.com email and confirm the demo checklist.",
    );
  return {
    ...state,
    applications: state.applications.map((a) =>
      a.code === app.code
        ? {
            ...a,
            name: app.name.trim(),
            email: app.email,
            classification: app.classification,
            background: app.background,
            skills: app.skills,
            documents: app.documents,
            stage: current.correction ? current.stage : 1,
            correction: false,
            history: [...a.history, time() + " · Application submitted"],
          }
        : a,
    ),
  };
}
export function review(
  state: State,
  code: string,
  role: number,
  action: string,
  note: string,
): State {
  const app = state.applications.find((a) => a.code === code);
  if (
    !app ||
    app.stage < 1 ||
    app.stage >= 12 ||
    app.correction ||
    app.rejected ||
    officers[app.stage - 1] !== role
  )
    throw Error("This persona cannot process this stage.");
  if ((action !== "advance" || app.stage === 9) && !note.trim())
    throw Error("A reason or simulated order reference is required.");
  if (!["advance", "return", "reject"].includes(action))
    throw Error("Invalid review action.");
  const next = {
    ...app,
    stage: app.stage + (action === "advance" ? 1 : 0),
    correction: action === "return",
    rejected: action === "reject",
    history: [
      ...app.history,
      time() +
        " · " +
        roles[role] +
        " · " +
        (action === "advance" ? stages[app.stage + 1] : action) +
        " · " +
        note,
    ],
  };
  let records = state.records;
  if (action === "advance" && app.stage === 9) {
    const orders = records["General Orders"] ?? [];
    if (
      orders.some(
        (order) => order.title.toLowerCase() === note.trim().toLowerCase(),
      )
    ) {
      throw Error("Use a unique simulated order reference.");
    }
    records = {
      ...records,
      "General Orders": [
        {
          id: "MEMBERSHIP-ORDER-" + code,
          title: note.trim(),
          details: "Simulated membership order · " + code,
          date: time().slice(0, 10),
          district: app.district,
          related: code,
          status: "Recorded",
        },
        ...orders,
      ],
    };
  }
  let members = state.members;
  if (next.stage === 12) {
    if (members.some((m) => m.email.toLowerCase() === app.email.toLowerCase()))
      throw Error("This email already belongs to a member.");
    next.memberId = nextId(members);
    records = {
      ...records,
      "General Orders": (records["General Orders"] ?? []).map((order) =>
        order.related === code ? { ...order, member: next.memberId } : order,
      ),
    };
    members = [
      ...members,
      {
        id: next.memberId,
        name: app.name,
        email: app.email,
        district: app.district,
        squadron: app.squadron,
        division: app.division,
        rank: ranks[0],
        status: "Active",
        designation: "Member",
        team: "",
        history: next.history,
      },
    ];
  }
  return {
    ...state,
    members,
    records,
    applications: state.applications.map((a) => (a.code === code ? next : a)),
    activity: [next.history.at(-1)!, ...state.activity],
  };
}
export function inspectRow(
  row: Row,
  members: Member[],
  district: number,
  squadron?: number,
) {
  const matches = members.filter(
    (m) =>
      (row.id && m.id === row.id) ||
      m.email.toLowerCase() === row.email.trim().toLowerCase() ||
      m.name.toLowerCase() === row.name.trim().toLowerCase(),
  );
  const conflict =
    matches.length > 1 ||
    matches.some(
      (m) =>
        m.district !== district ||
        (squadron !== undefined && m.squadron !== squadron),
    );
  const invalid =
    !row.name.trim() ||
    !emailValid(row.email.trim()) ||
    !ranks.includes(row.rank) ||
    (row.id !== "" && !matches.some((m) => m.id === row.id));
  return { matches, conflict, invalid };
}
export function consolidate(state: State, id: string): State {
  const submission = state.submissions.find((s) => s.id === id);
  if (!submission || submission.state !== "Pending" || !submission.rows.length)
    throw Error("Select a pending submission.");
  const members = [...state.members];
  let accepted = 0;
  for (const row of submission.rows) {
    if (row.resolution === "skip") continue;
    const { matches, conflict, invalid } = inspectRow(
      row,
      members,
      submission.district,
      submission.squadron,
    );
    if (
      invalid ||
      conflict ||
      (matches.length > 0 &&
        (row.resolution !== "update" ||
          !state.members.some((m) => m.id === matches[0].id)))
    )
      throw Error(
        "Correct invalid rows and explicitly resolve potential duplicates.",
      );
    const history = time() + " · Consolidated from " + id;
    if (matches.length) {
      const i = members.findIndex((m) => m.id === matches[0].id);
      members[i] = {
        ...members[i],
        name: row.name.trim(),
        email: row.email.trim(),
        rank: row.rank,
        history: [...members[i].history, history],
      };
    } else
      members.push({
        id: nextId(members),
        name: row.name.trim(),
        email: row.email.trim(),
        rank: row.rank,
        district: submission.district,
        squadron: submission.squadron,
        division: 1,
        status: "Active",
        designation: "Member",
        team: "",
        history: [history],
      });
    accepted++;
  }
  return {
    ...state,
    members,
    submissions: state.submissions.map((s) =>
      s.id === id ? { ...s, state: "Accepted" } : s,
    ),
    activity: [
      time() + " · " + id + " accepted (" + accepted + " records)",
      ...state.activity,
    ],
  };
}

const transferStages = ["Requested", "Endorsed", "Acknowledged", "Approved"];
export function advanceTransfer(
  state: State,
  id: string,
  role: number,
  district: number,
): State {
  const name = "Membership transfers";
  const records = state.records[name] ?? [];
  const request = records.find((record) => record.id === id);
  if (!request?.source || !request.destination || !request.member)
    throw Error("Select a transfer request.");
  const { source, destination } = request;
  const step = transferStages.indexOf(request.status ?? "");
  const requiredDistrict = step === 0 ? source.district : destination.district;
  if (
    step < 0 ||
    step >= 3 ||
    (step === 2
      ? role !== 0
      : role !== 0 && (role !== 1 || district !== requiredDistrict))
  ) {
    throw Error("This persona cannot process the current transfer stage.");
  }
  const member = state.members.find((m) => m.id === request.member);
  if (
    !member ||
    member.district !== source.district ||
    member.squadron !== source.squadron ||
    member.division !== source.division
  ) {
    throw Error(
      "The original assignment has changed. Create an updated request.",
    );
  }
  const status = transferStages[step + 1];
  return {
    ...state,
    records: {
      ...state.records,
      [name]: records.map((record) =>
        record.id === id ? { ...record, status } : record,
      ),
    },
    members:
      status === "Approved"
        ? state.members.map((m) =>
            m.id === member.id
              ? {
                  ...m,
                  ...destination,
                  history: [
                    ...m.history,
                    time() +
                      " · Transfer approved from District " +
                      source.district +
                      " / Squadron " +
                      source.squadron +
                      " to District " +
                      destination.district +
                      " / Squadron " +
                      destination.squadron,
                  ],
                }
              : m,
          )
        : state.members,
    activity: [
      time() + " · Transfer " + status.toLowerCase() + " · " + member.id,
      ...state.activity,
    ],
  };
}
