"use client";
import Link from "next/link";
import {
  Anchor,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ChartNoAxesCombined,
  ClipboardList,
  Compass,
  Landmark,
  Layers3,
  Package,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import { roles, type Member } from "./model";
import { branding, Emblem } from "./branding";
import { districtDirectory, districtLabel } from "./districts";
export const disclaimer = branding.disclaimer;
export function Brand() {
  return (
    <Link href="/" className="brand">
      <span>
        <Emblem fallback={<Anchor size={21} />} />
      </span>
      <div>
        {branding.product}
        <small>{branding.organization.toUpperCase()}</small>
      </div>
    </Link>
  );
}
export function Notice() {
  return (
    <footer>
      {disclaimer} · Developed by {branding.developer}. Changes are stored in
      this browser and are not synchronized across devices.
    </footer>
  );
}
export function Pill({ children }: { children: React.ReactNode }) {
  return <span className="pill">{children}</span>;
}
export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="empty">{children}</p>;
}
export function History({ items }: { items: string[] }) {
  return items.length ? (
    <ul className="history">
      {[...items].reverse().map((s, i) => (
        <li key={i}>{s}</li>
      ))}
    </ul>
  ) : (
    <Empty>No activity recorded.</Empty>
  );
}
export function Credential({ member }: { member: Member }) {
  return (
    <div className="credential" data-present="credential">
      <Emblem fallback={<ShieldCheck size={36} />} />
      <strong>DEMO ONLY — NOT AN OFFICIAL CREDENTIAL</strong>
      <h2>{member.name}</h2>
      <p>
        {member.rank} · {member.designation} · {member.status}
      </p>
      <p>
        {districtLabel(member.district)} · Squadron {member.squadron} · Division{" "}
        {member.division}
      </p>
      <code>{member.id}</code>
      <p>
        {member.credential
          ? member.credential.status +
            " · Valid through " +
            member.credential.expires
          : "Preview only · Issuance pending"}
      </p>
    </div>
  );
}
export const scenarios = [
  {
    title: "From invitation to membership",
    icon: UsersRound,
    steps: [
      [
        "Create an invitation",
        "/admin?role=2&tab=Invitations",
        "Create a code and copy it for use in the member app.",
      ],
      [
        "Submit an application",
        "/member?mode=applicant",
        "Enter the code, complete the sample form, and submit.",
      ],
      [
        "Process review stages",
        "/admin?role=2&tab=Applications",
        "Use the persona selector to process the assigned stages and record a simulated order.",
      ],
      [
        "Verify activation",
        "/admin?tab=Roster",
        "Search for the activated member and open their digital preview.",
      ],
    ],
  },
  {
    title: "Nationwide roster consolidation",
    icon: Layers3,
    steps: [
      [
        "Upload a roster",
        "/admin?role=1&tab=Consolidation",
        "Download the template, upload it, map the columns, and submit.",
      ],
      [
        "Review submissions",
        "/admin?tab=Consolidation",
        "Open pending submissions, resolve potential duplicates, and accept valid records.",
      ],
      [
        "Verify consolidated totals",
        "/admin?tab=Overview",
        "Check the dashboard or search the roster for accepted members.",
      ],
    ],
  },
  {
    title: "Organizational management",
    icon: Landmark,
    steps: [
      [
        "Explore the hierarchy",
        "/admin?tab=Organization",
        "Open a district, then a squadron to see its divisions and personnel.",
      ],
      [
        "Inspect leadership",
        "/admin?tab=Leadership%20assignments",
        "Open the Table of Organization and inspect appointment records.",
      ],
    ],
  },
  {
    title: "DRG/QRT and resources",
    icon: Package,
    steps: [
      [
        "Review team records",
        "/admin?role=7&tab=DRG%2FQRT%20registry",
        "Inspect synthetic affiliations and related personnel records.",
      ],
      [
        "Record a transaction",
        "/admin?role=8&tab=Purchases",
        "Select a stock item and record a sample purchase.",
      ],
    ],
  },
  {
    title: "Leadership and General Orders",
    icon: ClipboardList,
    steps: [
      [
        "Record election results",
        "/admin?tab=Elections",
        "Record the outcome of a fictional manual election.",
      ],
      [
        "Record an order reference",
        "/admin?tab=General%20Orders",
        "Add a simulated reference and effective date.",
      ],
      [
        "Record the appointment",
        "/admin?tab=Leadership%20assignments",
        "Add a leadership assignment linked to the appointment reference.",
      ],
    ],
  },
];
export function Guide({
  index,
  step,
  close,
  set,
}: {
  index: number;
  step: number;
  close: () => void;
  set: (n: number) => void;
}) {
  const scenario = scenarios[index];
  const [title, href, details] = scenario.steps[step];
  return (
    <aside className="guide">
      <div className="row spread">
        <strong>{scenario.title}</strong>
        <button className="plain" onClick={close}>
          Exit guide
        </button>
      </div>
      <small>
        Step {step + 1} of {scenario.steps.length}
      </small>
      <h3>{title}</h3>
      <p>{details}</p>
      <div className="row">
        <Link
          className="button primary"
          href={
            href +
            (href.includes("?") ? "&" : "?") +
            "guide=" +
            index +
            "&step=" +
            step
          }
        >
          Open workflow <ArrowRight size={15} />
        </Link>
        <button
          onClick={() => set(step < scenario.steps.length - 1 ? step + 1 : 0)}
        >
          {step < scenario.steps.length - 1 ? "Next step" : "Restart"}
        </button>
      </div>
    </aside>
  );
}
export const personas = [
  ["Invited applicant", "/member?mode=applicant", UserRound],
  ["Existing member", "/member", BadgeCheck],
  ...roles.map(
    (r, i) =>
      [
        r,
        "/admin?role=" + i,
        [
          ChartNoAxesCombined,
          Landmark,
          UsersRound,
          UsersRound,
          ShieldCheck,
          ShieldCheck,
          BookOpen,
          Compass,
          Package,
        ][i],
      ] as const,
  ),
] as const;
export function DistrictOptions() {
  return districtDirectory.map((district) => (
    <option value={district.id} key={district.id}>
      {districtLabel(district.id)} ({district.pcgaCode})
    </option>
  ));
}
