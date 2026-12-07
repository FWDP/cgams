export const districtDirectory = [
  {
    id: 1,
    number: "01",
    name: "National Capital Region - Central Luzon",
    pcgCode: "CGDNCR-CL",
    pcgaCode: "CGADNCR-CL",
  },
  {
    id: 2,
    number: "02",
    name: "Central Visayas",
    pcgCode: "CGDCV",
    pcgaCode: "CGADCV",
  },
  {
    id: 3,
    number: "03",
    name: "South Western Mindanao",
    pcgCode: "CGDSWM",
    pcgaCode: "CGADSWM",
  },
  {
    id: 4,
    number: "04",
    name: "Palawan",
    pcgCode: "CGDPAL",
    pcgaCode: "CGADPAL",
  },
  {
    id: 5,
    number: "05",
    name: "Southern Tagalog",
    pcgCode: "CGDSTL",
    pcgaCode: "CGADSTL",
  },
  {
    id: 6,
    number: "06",
    name: "Western Visayas",
    pcgCode: "CGDWV",
    pcgaCode: "CGADWV",
  },
  {
    id: 7,
    number: "07",
    name: "North Western Luzon",
    pcgCode: "CGDNWLZN",
    pcgaCode: "CGADNWLZN",
  },
  {
    id: 8,
    number: "08",
    name: "South Eastern Mindanao",
    pcgCode: "CGDSEM",
    pcgaCode: "CGADSEM",
  },
  {
    id: 9,
    number: "09",
    name: "Bicol",
    pcgCode: "CGDBCL",
    pcgaCode: "CGADBCL",
  },
  {
    id: 10,
    number: "10",
    name: "Northern Mindanao",
    pcgCode: "CGDNM",
    pcgaCode: "CGADNM",
  },
  {
    id: 11,
    number: "11",
    name: "Eastern Visayas",
    pcgCode: "CGDEV",
    pcgaCode: "CGADEV",
  },
  {
    id: 12,
    number: "12",
    name: "North Eastern Luzon",
    pcgCode: "CGDNELZN",
    pcgaCode: "CGADNELZN",
  },
  {
    id: 13,
    number: "13",
    name: "Southern Visayas",
    pcgCode: "CGDSV",
    pcgaCode: "CGADSV",
  },
  {
    id: 14,
    number: "14",
    name: "Southern Mindanao",
    pcgCode: "CGDSM",
    pcgaCode: "CGADSM",
  },
  {
    id: 15,
    number: "15",
    name: "North Eastern Mindanao",
    pcgCode: "CGDNEM",
    pcgaCode: "CGADNEM",
  },
  {
    id: 16,
    number: "16",
    name: "Bangsamoro Autonomous Region in Muslim Mindanao",
    pcgCode: "CGDBARMM",
    pcgaCode: "CGADBARMM",
  },
  {
    id: 17,
    number: "17",
    name: "Kalayaan Island Group",
    pcgCode: "CGDKIG",
    pcgaCode: "CGADKIG",
  },
] as const;

export const districtNotice =
  "Stakeholder-provided district reference data pending formal institutional validation. Counts and units are synthetic.";
export const districtById = (id: number) =>
  districtDirectory.find((district) => district.id === id);
export const districtLabel = (id: number) => {
  const district = districtById(id);
  return district ? district.number + " · " + district.name : "District " + id;
};
export const districts = districtDirectory.map((district) =>
  districtLabel(district.id),
);
