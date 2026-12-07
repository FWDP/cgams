import { officers, roles, stages, type State } from "./model";

export type PresentationContext = {
  invitation?: string;
  submission?: string;
};
export type PresentationMode = "full" | "quick" | "stakeholder" | "commercial";
export type PresentationStep = {
  scenario: number;
  title: string;
  action: string;
  notes: string;
  target: string;
  route: (context: PresentationContext, state: State) => string;
  role?: string;
  event?: string;
};
export const presentationScenarios = [
  "Nationwide Management",
  "Nationwide Roster Consolidation",
  "Invitation-Based Membership",
  "Mobile Member Experience",
  "DRG/QRT and Resource Management",
  "Leadership and Governance",
  "District and Squadron Management",
  "Activities and Rewards",
  "Sponsorship and Funding",
  "Platform Sustainability",
  "Future Technology Roadmap",
];
const admin = (tab: string, role = 0, options: Record<string, string> = {}) =>
  "/admin?" + new URLSearchParams({ tab, role: String(role), ...options });
const view = (
  scenario: number,
  title: string,
  target: string,
  route: PresentationStep["route"],
  action: string,
  notes: string,
  role?: string,
  event?: string,
): PresentationStep => ({
  scenario,
  title,
  target,
  route,
  action,
  notes,
  role,
  event,
});
const dashboard = view(
  0,
  "National dashboard",
  "[data-present='national-metrics']",
  () => admin("Overview"),
  "Point out the membership and district totals, then select Next.",
  "The seeded demonstration brings approximately 5,000 fictional members in 17 stakeholder-listed districts into a single view.",
  roles[0],
);
const hierarchy = view(
  0,
  "Districts and subordinate units",
  "[data-present='district-units']",
  () => admin("Organization", 0, { browse: "1", unit: "1" }),
  "Review District 01 and its expanded Squadron 1. Select Next when ready.",
  "National administrators can see how membership is distributed across districts, squadrons, and divisions.",
  roles[0],
);
const loadRoster = view(
  1,
  "Import and validate a district roster",
  "[data-present='import-action']",
  () => admin("Consolidation", 1),
  "Select Load Sample Roster, then Preview mapped rows. Review the validation counts and potential duplicate, then select Submit roster.",
  "A district can validate its spreadsheet before sending it to national administration. The sample includes a valid new entry and a potential match that requires a decision.",
  roles[1],
  "roster-submitted",
);
const acceptRoster = view(
  1,
  "Resolve the match and consolidate",
  "[data-present='resolve-roster']",
  (c) =>
    admin("Consolidation", 0, { submission: c.submission ?? "DEMO-RST-002" }),
  "On the potential duplicate row, choose Skip row or explicitly update the matching member. Then select Accept and consolidate.",
  "A reviewer decides how to handle potential matches before approved roster rows enter the nationwide registry.",
  roles[0],
  "roster-accepted",
);
const updatedRoster = view(
  1,
  "Updated national roster",
  "[data-present='roster-results']",
  (c, s) => {
    const submission = s.submissions.find((item) => item.id === c.submission);
    const row =
      submission?.state === "Accepted"
        ? submission.rows.find((row) => !row.id && row.resolution !== "skip")
        : undefined;
    return admin("Roster", 0, row ? { find: row.email } : {});
  },
  "Check the imported member in the roster, then select Next.",
  "An accepted submission becomes visible through the same centralized registry used by the dashboard.",
  roles[0],
);
const updatedDashboard = view(
  1,
  "Updated dashboard totals",
  "[data-present='national-metrics']",
  () => admin("Overview"),
  "Compare the totals with the opening view and select Next.",
  "New accepted members are reflected automatically in the dashboard.",
  roles[0],
);
const invite = view(
  2,
  "Create a membership invitation",
  "[data-present='create-invitation']",
  () => admin("Invitations", 2),
  "Select Create Membership Invitation. The generated code opens the applicant's draft on the next step.",
  "The squadron can initiate the workflow and preassign the applicant's organizational scope.",
  roles[2],
  "invitation-created",
);
const applicationRoute = (c: PresentationContext) =>
  "/member?" +
  new URLSearchParams({ mode: "applicant", code: c.invitation ?? "DEMO-2026" });
const apply = view(
  2,
  "Complete the fictional application",
  "[data-present='application-action']",
  applicationRoute,
  "Select Fill Sample Data, select Continue twice, confirm the declaration, and select Submit application.",
  "The same invitation follows the applicant from their first entry to a submitted application in the review queue.",
  "Invited applicant",
  "application-submitted",
);
const applyOverview = view(
  2,
  "Membership application overview",
  "[data-present='application-action']",
  applicationRoute,
  "Open the fictional form or inspect its current status. Use Fill Sample Data if you want to preview the form, then select Next.",
  "Applicants follow a structured application, and reviewers can follow its progression from the same browser.",
  "Invited applicant",
);
const reviewSteps = officers.map((role, i) =>
  view(
    2,
    stages[i + 2],
    "[data-present='review-action']",
    (c, state) => {
      const application = c.invitation ?? "DEMO-REVIEW";
      const record = state.applications.find(
        (entry) => entry.code === application,
      );
      return admin("Applications", role, {
        application,
        district: String(record?.district ?? 1),
        squadron: String(record?.squadron ?? 1),
        division: String(record?.division ?? 1),
      });
    },
    (i === 8 ? "Select Use Sample Order Reference, then " : "") +
      "Select " +
      stages[i + 2] +
      ".",
    i === 10
      ? "Activation creates a permanent fictional membership record after the required approval stages."
      : i === 7
        ? "The designated approving persona records simulated authorization. The applicant still has further requirements before activation."
        : "The assigned persona records this stage in the application history so staff can see how the application progressed.",
    roles[role],
    "review-" + (i + 2),
  ),
);
const activated = view(
  2,
  "Activated membership record",
  "[data-present='roster-results']",
  (c, s) => {
    const member = s.applications.find(
      (a) => a.code === c.invitation,
    )?.memberId;
    return admin("Roster", 0, member ? { find: member } : {});
  },
  "Open the resulting roster record to inspect its membership preview, or select Next.",
  "A completed simulated approval process produces a single permanent record, available in the national roster.",
  roles[0],
);
const mobile = view(
  3,
  "Sample member and digital preview",
  "[data-present='credential']",
  () => "/member",
  "Review the sample member's status, rank, assignment, and clearly marked digital preview. Select Next.",
  "Members can see the same assignment and status shown to staff. The preview is visibly marked as a demonstration.",
  "Existing member",
);
const services = view(
  3,
  "Training and member services",
  "[data-present='member-services']",
  () => "/member",
  "Point out training records and the renewal and replacement controls, then select Next.",
  "This view brings status, learning records, and credential service requests into one place.",
  "Existing member",
);
const team = view(
  4,
  "Fictional team and administrative roster",
  "[data-present='team-roster']",
  () => admin("DRG/QRT registry", 7, { record: "PRESENT-TEAM" }),
  "Inspect the District 01 team and its personnel. Point out the linked training and qualifications, then select Next.",
  "Team leads can review the people and capabilities assigned to a team using the central membership registry.",
  roles[7],
);
const assets = view(
  4,
  "Associated assets",
  "[data-present='selected-record']",
  () => admin("Assets & equipment", 8, { record: "PRESENT-ASSET" }),
  "Review the team support asset and its maintenance history, then select Next.",
  "The asset inventory gives resource staff a common record of equipment and recorded maintenance.",
  roles[8],
);
const inventory = view(
  4,
  "District inventory",
  "[data-present='selected-record']",
  () => admin("Inventory", 8, { record: "SEED-6-0" }),
  "Review the on-hand quantity for Demo stock 1, then select Next.",
  "Purchases and issuances affect the on-hand count in the inventory record.",
  roles[8],
);
const purchase = view(
  4,
  "Record a sample purchase",
  "[data-present='sample-purchase']",
  () => admin("Purchases", 8, { sample: "purchase" }),
  "Review the prefilled purchase of two units of Demo stock 1 and select Save record.",
  "Recording a purchase adds received units to stock through the existing inventory transaction.",
  roles[8],
  "purchase-saved",
);
const leaders = view(
  5,
  "Table of Organization",
  "[data-present='selected-record']",
  () => admin("Leadership assignments", 0, { record: "PRESENT-APPOINTMENT" }),
  "Point out the incumbent District 01 training coordinator and the appointment reference, then select Next.",
  "The Table of Organization shows the effective appointment for the position.",
  roles[0],
);
const elections = view(
  5,
  "Manually recorded election result",
  "[data-present='selected-record']",
  () => admin("Elections", 0, { record: "PRESENT-ELECTION" }),
  "Review the manually recorded outcome and simulated candidate, then select Next.",
  "A fictional election result can be tracked separately from the endorsement, order, and effective appointment.",
  roles[0],
);
const order = view(
  5,
  "Simulated General Order and appointment",
  "[data-present='selected-record']",
  () => admin("General Orders", 0, { record: "PRESENT-ORDER" }),
  "Review the expanded simulated order and its related appointment. Select Finish presentation.",
  "Recording the order provides the basis for the effective appointment. The Table of Organization reflects the appointment once its effective date is reached.",
  roles[0],
);

const registry = view(
  0,
  "Membership across 17 districts",
  "[data-present='roster-results']",
  () => admin("Roster"),
  "Use the district filter to inspect membership by district, then select Next.",
  "District names and codes were supplied by stakeholders and await formal validation. Member records and counts are synthetic.",
  roles[0],
);
const districtScope = {
  ...hierarchy,
  scenario: 6,
  route: () =>
    admin("Organization", 1, { district: "1", browse: "1", unit: "1" }),
  role: roles[1],
};
const squadronScope = view(
  6,
  "Squadron membership scope",
  "[data-present='roster-results']",
  () => admin("Roster", 2, { district: "1", squadron: "1" }),
  "Review the roster for the selected squadron. Select Next when ready.",
  "A squadron persona sees its own scope in the existing demonstration registry.",
  roles[2],
);
const register = view(
  7,
  "Register for an activity",
  "[data-present='register-activity']",
  () => "/member?section=Activities",
  "Select Register interest on Coastal stewardship day.",
  "The Member Portal records interest in a fictional activity and sends the registration to the demonstration attendance queue.",
  "Auxiliary member",
  "activity-registered",
);
const attendance = view(
  7,
  "Verify attendance",
  "[data-present='confirm-attendance']",
  () => admin("Activity attendance"),
  "Select Confirm attendance for Coastal stewardship day.",
  "An authorized demonstration administrator confirms participation. This awards 100 simulated points once.",
  roles[0],
  "attendance-confirmed",
);
const redeem = view(
  7,
  "Redeem a sponsored benefit",
  "[data-present='redeem-benefit']",
  () => "/member?section=Rewards",
  "Select Redeem demo voucher for the Reusable field kit voucher.",
  "A simulated voucher costs 80 points. Points have no financial value and do not affect membership.",
  "Auxiliary member",
  "benefit-redeemed",
);
const rewards = view(
  7,
  "Review the rewards balance",
  "[data-present='rewards-balance']",
  () => "/member?section=Rewards",
  "Review the attendance credit and voucher deduction, then select Next.",
  "The same browser stores both transactions. The standard walkthrough leaves 60 simulated points.",
  "Auxiliary member",
);
const sponsor = view(
  8,
  "Funded member access and aggregate impact",
  "[data-present='sponsor-impact']",
  () => "/sponsor",
  "Review the sponsor profile and funded member count, then select Next.",
  "Blue Current Foundation is a fictional example covering access for 500 members. Sponsor reporting uses aggregate data.",
  "Sponsor representative",
);
const sponsorReport = view(
  8,
  "Fictional funding report",
  "[data-present='sponsor-report']",
  () => "/sponsor",
  "Open View fictional invoice and impact report, then select Next.",
  "Technology funding periods and coverage are shown independently of membership eligibility.",
  "Sponsor representative",
);
const commercial = view(
  9,
  "Separate sustainability demonstration",
  "[data-present='operator-access'],[data-present='operator-dashboard']",
  () => "/platform",
  "Select Enter as Platform Operator to view fictional metrics and recovery assumptions. Select Finish presentation when ready.",
  "Operating expenses and recovery assumptions are for internal commercial discussion only.",
  "Platform Operator",
);
const roadmap = view(
  10,
  "Future integrations",
  "[data-present='roadmap']",
  () => "/future",
  "Review the exploratory initiatives, then select Finish presentation.",
  "These initiatives are roadmap concepts with no implemented integration or confirmed partnership.",
);
const stakeholderSteps = [
  dashboard,
  registry,
  districtScope,
  squadronScope,
  loadRoster,
  acceptRoster,
  updatedRoster,
  mobile,
  services,
  register,
  attendance,
  redeem,
  rewards,
  sponsor,
  sponsorReport,
  roadmap,
];

export const stakeholderEntries = [
  {
    label: "National Administration Demo",
    scenario: 0,
    role: "National administrator",
    description: "Review the national totals and searchable district registry.",
  },
  {
    label: "District and Squadron Management Demo",
    scenario: 6,
    role: "District administrator",
    description: "Inspect District 01 and the scoped Squadron 1 roster.",
  },
  {
    label: "Membership and Roster Demo",
    scenario: 1,
    role: "District administrator",
    description:
      "Load the sample workbook and consolidate the district roster.",
  },
  {
    label: "Mobile Member Experience Demo",
    scenario: 3,
    role: "Auxiliary member",
    description: "Review the fictional member, digital ID, and training.",
  },
  {
    label: "Activities and Rewards Demo",
    scenario: 7,
    role: "Auxiliary member",
    description: "Register, confirm attendance and redeem a simulated voucher.",
  },
  {
    label: "Sponsorship and Funding Demo",
    scenario: 8,
    role: "Sponsor representative",
    description: "Review funded coverage, commitments, and aggregate impact.",
  },
  {
    label: "Platform Sustainability Demo",
    scenario: 9,
    role: "Platform Operator",
    description:
      "Open a separate commercial walkthrough with fictional assumptions.",
  },
  {
    label: "Future Technology Roadmap",
    scenario: 10,
    role: "Demo visitor",
    description: "Review potential integrations and their current status.",
  },
] as const;

export const presentationPlans: Record<PresentationMode, PresentationStep[]> = {
  stakeholder: stakeholderSteps,
  commercial: [commercial],
  full: [
    dashboard,
    hierarchy,
    loadRoster,
    acceptRoster,
    updatedRoster,
    updatedDashboard,
    invite,
    apply,
    ...reviewSteps,
    activated,
    mobile,
    services,
    team,
    assets,
    inventory,
    purchase,
    {
      ...inventory,
      title: "Verify updated stock",
      action: "Confirm Demo stock 1 increased by two units, then select Next.",
    },
    leaders,
    elections,
    order,
  ],
  quick: [
    dashboard,
    loadRoster,
    acceptRoster,
    updatedRoster,
    applyOverview,
    mobile,
    {
      ...inventory,
      action: "Point out the on-hand quantity. Select Finish presentation.",
    },
  ],
};
