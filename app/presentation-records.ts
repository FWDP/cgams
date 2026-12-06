import { memberId, type RecordItem, type State } from "./model";

export function addPresentationRecords(
  records: State["records"],
): State["records"] {
  const person = memberId(1);
  const member = memberId(18);
  const date = "2026-01-15";
  const item = (
    id: string,
    title: string,
    details: string,
    extra: Partial<RecordItem> = {},
  ): RecordItem => ({
    id: "PRESENT-" + id,
    title,
    details,
    date,
    district: 1,
    status: "Recorded",
    ...extra,
  });
  const additions = {
    "DRG/QRT registry": item(
      "TEAM",
      "Demo team 1",
      "District 01 administrative team. Associated asset: Demo team 1 support kit.",
      { member: person, related: "PRESENT-ASSET" },
    ),
    "Training & attendance": item(
      "TRAINING",
      "District 01 safety orientation",
      "Synthetic attendance recorded.",
      { member },
    ),
    "Skills & qualifications": item(
      "SKILL",
      "Equipment inventory orientation",
      "Fictional team administrative qualification.",
      { member: person },
    ),
    "Assets & equipment": item(
      "ASSET",
      "Demo team 1 support kit",
      "Fictional equipment assigned to Demo team 1 in District 01.",
      { related: "PRESENT-TEAM" },
    ),
    Maintenance: item(
      "MAINTENANCE",
      "Support kit inventory inspection",
      "Inspection recorded for the fictional support kit.",
      { related: "PRESENT-ASSET" },
    ),
    Elections: item(
      "ELECTION",
      "District 01 training coordinator election",
      "Manual result recorded for the fictional candidate. Endorsed and forwarded for a simulated order.",
      { member: person, status: "Order recorded" },
    ),
    "General Orders": item(
      "ORDER",
      "DEMO-ORDER-PRESENTATION",
      "Simulated appointment of the District 01 training coordinator. Related election: District 01 training coordinator election.",
      { member: person, related: "PRESENT-ELECTION" },
    ),
    "Leadership assignments": item(
      "APPOINTMENT",
      "District 01 training coordinator",
      "Appointment recorded under DEMO-ORDER-PRESENTATION, effective January 15, 2026.",
      { member: person, related: "PRESENT-ORDER", status: "Effective" },
    ),
  };
  const supplemented = { ...records };
  for (const [module, sample] of Object.entries(additions)) {
    const existing = records[module] ?? [];
    if (!existing.some((record) => record.id === sample.id))
      supplemented[module] = [...existing, sample];
  }
  return supplemented;
}
