import { memberId, type Member, type State } from "./model";

export const demoMemberId = memberId(18);
export const activities = [
  {
    id: "coastal-cleanup",
    title: "Coastal stewardship day",
    category: "Coastal cleanup",
    date: "January 16, 2027",
    details: "Fictional shoreline stewardship and waste sorting exercise.",
    points: 100,
  },
  {
    id: "safety-seminar",
    title: "Maritime safety seminar",
    category: "Training and seminars",
    date: "January 23, 2027",
    details: "Classroom discussion of volunteer safety and basic prevention.",
    points: 75,
  },
  {
    id: "community-outreach",
    title: "Community information session",
    category: "Community outreach",
    date: "February 6, 2027",
    details: "Sample public education and volunteer orientation activity.",
    points: 50,
  },
] as const;
export const benefits = [
  {
    id: "kit",
    title: "Reusable field kit voucher",
    sponsor: "Blue Current Foundation",
    points: 80,
    expires: "2027-03-31",
  },
  {
    id: "workshop",
    title: "Learning materials voucher",
    sponsor: "Harbor Lantern Cooperative",
    points: 120,
    expires: "2027-06-30",
  },
] as const;
export const placements = [
  "Member home",
  "Member benefits",
  "Advocacy campaigns",
  "Community announcements",
] as const;
export type Campaign = {
  id: string;
  title: string;
  sponsor: string;
  copy: string;
  placement: (typeof placements)[number];
  from: string;
  until: string;
  paused: boolean;
  impressions: number;
  engagement: number;
};
type Participation = {
  member: string;
  activity: string;
  registered: string;
  attended?: string;
};
type PointsEntry = {
  member: string;
  reason: string;
  points: number;
  date: string;
};
type Redemption = {
  member: string;
  benefit: string;
  reference: string;
  date: string;
};
export type EngagementState = {
  participation: Participation[];
  points: PointsEntry[];
  redemptions: Redemption[];
  preferences: Record<string, boolean>;
  campaigns: Campaign[];
  assumptions: { developmentCost: number; revenueShare: number };
};

const baseline: EngagementState = {
  participation: [
    {
      member: demoMemberId,
      activity: "orientation",
      registered: "2026-09-15",
      attended: "2026-09-15",
    },
  ],
  points: [
    {
      member: demoMemberId,
      reason: "Orientation recognition",
      points: 40,
      date: "2026-09-15",
    },
  ],
  redemptions: [],
  preferences: {},
  campaigns: [
    {
      id: "blue-current",
      title: "Volunteer access sponsorship",
      sponsor: "Blue Current Foundation",
      copy: "A fictional programme supporting technology access for auxiliary volunteers.",
      placement: "Member home",
      from: "2026-01-01",
      until: "2027-12-31",
      paused: false,
      impressions: 1240,
      engagement: 112,
    },
  ],
  assumptions: { developmentCost: 350000, revenueShare: 30 },
};
export const engagementOf = (state: State) => state.engagement ?? baseline;
export const pointsBalance = (data: EngagementState, member: string) =>
  data.points.reduce(
    (sum, entry) => sum + (entry.member === member ? entry.points : 0),
    0,
  );
export const activityTitle = (id: string) =>
  activities.find((activity) => activity.id === id)?.title ??
  "District safety orientation";
export const todayISO = () => new Date().toISOString().slice(0, 10);

export function registerActivity(
  state: State,
  member: string,
  id: string,
  date = todayISO(),
): State {
  const data = engagementOf(state);
  if (
    !activities.some((activity) => activity.id === id) ||
    !state.members.some(
      (person) => person.id === member && person.status === "Active",
    )
  )
    throw Error("An active demo membership and listed activity are required.");
  if (
    data.participation.some(
      (row) => row.member === member && row.activity === id,
    )
  )
    throw Error("Interest is already registered.");
  return {
    ...state,
    engagement: {
      ...data,
      participation: [
        ...data.participation,
        { member, activity: id, registered: date },
      ],
    },
  };
}

export function confirmAttendance(
  state: State,
  member: string,
  id: string,
  mayReview: (member: Member) => boolean,
  date = todayISO(),
): State {
  const data = engagementOf(state);
  const person = state.members.find((person) => person.id === member);
  const activity = activities.find((activity) => activity.id === id);
  const entry = data.participation.find(
    (row) => row.member === member && row.activity === id,
  );
  if (!person || !mayReview(person) || !activity || !entry || entry.attended)
    throw Error(
      "Attendance requires a pending registration in your demo administrative scope.",
    );
  return {
    ...state,
    engagement: {
      ...data,
      participation: data.participation.map((row) =>
        row === entry ? { ...row, attended: date } : row,
      ),
      points: [
        ...data.points,
        {
          member,
          reason: activity.title + " attendance",
          points: activity.points,
          date,
        },
      ],
    },
  };
}

export function redeemBenefit(
  state: State,
  member: string,
  id: string,
  date = todayISO(),
): State {
  const data = engagementOf(state);
  const benefit = benefits.find((item) => item.id === id);
  if (
    !state.members.some(
      (person) => person.id === member && person.status === "Active",
    ) ||
    !benefit ||
    benefit.expires < date ||
    pointsBalance(data, member) < benefit.points ||
    data.redemptions.some((row) => row.member === member && row.benefit === id)
  )
    throw Error(
      "This benefit is expired, already redeemed, or requires more points.",
    );
  return {
    ...state,
    engagement: {
      ...data,
      redemptions: [
        ...data.redemptions,
        {
          member,
          benefit: id,
          reference:
            "DEMO-VOUCHER-" +
            String(data.redemptions.length + 1).padStart(3, "0"),
          date,
        },
      ],
      points: [
        ...data.points,
        { member, reason: benefit.title, points: -benefit.points, date },
      ],
    },
  };
}
