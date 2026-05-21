import { PrismaClient, ExamCategory } from "@prisma/client";
import { EXAM_DEFINITIONS } from "@crackgenius/eligibility-engine";

const prisma = new PrismaClient();

const INDIAN_STATES = [
  { code: "AP", name: "Andhra Pradesh" },
  { code: "AR", name: "Arunachal Pradesh" },
  { code: "AS", name: "Assam" },
  { code: "BR", name: "Bihar" },
  { code: "CG", name: "Chhattisgarh" },
  { code: "DL", name: "Delhi" },
  { code: "GA", name: "Goa" },
  { code: "GJ", name: "Gujarat" },
  { code: "HR", name: "Haryana" },
  { code: "HP", name: "Himachal Pradesh" },
  { code: "JH", name: "Jharkhand" },
  { code: "KA", name: "Karnataka" },
  { code: "KL", name: "Kerala" },
  { code: "MP", name: "Madhya Pradesh" },
  { code: "MH", name: "Maharashtra" },
  { code: "MN", name: "Manipur" },
  { code: "ML", name: "Meghalaya" },
  { code: "MZ", name: "Mizoram" },
  { code: "NL", name: "Nagaland" },
  { code: "OD", name: "Odisha" },
  { code: "PB", name: "Punjab" },
  { code: "RJ", name: "Rajasthan" },
  { code: "SK", name: "Sikkim" },
  { code: "TN", name: "Tamil Nadu" },
  { code: "TS", name: "Telangana" },
  { code: "TR", name: "Tripura" },
  { code: "UP", name: "Uttar Pradesh" },
  { code: "UK", name: "Uttarakhand" },
  { code: "WB", name: "West Bengal" },
];

const CATEGORY_MAP: Record<string, ExamCategory> = {
  SSC: "SSC",
  UPSC: "UPSC",
  BANKING: "BANKING",
  RAILWAY: "RAILWAY",
  DEFENCE: "DEFENCE",
  TEACHING: "TEACHING",
  PSU: "PSU",
  STATE: "STATE",
};

async function main() {
  for (const state of INDIAN_STATES) {
    await prisma.state.upsert({
      where: { code: state.code },
      update: { name: state.name },
      create: state,
    });
  }

  for (const exam of EXAM_DEFINITIONS) {
    await prisma.exam.upsert({
      where: { slug: exam.slug },
      update: {
        name: exam.name,
        category: CATEGORY_MAP[exam.category] ?? "SSC",
        conductingBody: getConductingBody(exam.slug),
        description: `${exam.name} — government recruitment examination`,
      },
      create: {
        slug: exam.slug,
        name: exam.name,
        category: CATEGORY_MAP[exam.category] ?? "SSC",
        conductingBody: getConductingBody(exam.slug),
        description: `${exam.name} — government recruitment examination`,
      },
    });
  }

  const plans = [
    {
      code: "FREE",
      name: "Free",
      priceInr: 0,
      features: { eligibilityExams: 5, resumeScans: 1 },
    },
    {
      code: "PRO",
      name: "Pro",
      priceInr: 299,
      features: { eligibilityExams: -1, resumeScans: 5 },
    },
    {
      code: "GENIUS",
      name: "Genius",
      priceInr: 599,
      features: { eligibilityExams: -1, resumeScans: 20 },
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { code: plan.code },
      update: plan,
      create: plan,
    });
  }

  const ssc = await prisma.exam.findUnique({ where: { slug: "ssc-cgl" } });
  if (ssc) {
    const topics = [
      "General Intelligence & Reasoning",
      "General Awareness",
      "Quantitative Aptitude",
      "English Comprehension",
    ];
    for (let i = 0; i < topics.length; i++) {
      const existing = await prisma.syllabusTopic.findFirst({
        where: { examId: ssc.id, title: topics[i] },
      });
      if (!existing) {
        await prisma.syllabusTopic.create({
          data: { examId: ssc.id, title: topics[i], order: i + 1 },
        });
      }
    }
  }

  console.log("Seed completed: states, exams, plans, syllabus");
}

function getConductingBody(slug: string): string {
  const map: Record<string, string> = {
    "ssc-cgl": "Staff Selection Commission",
    "ssc-chsl": "Staff Selection Commission",
    "ssc-mts": "Staff Selection Commission",
    "ibps-po": "IBPS",
    "ibps-clerk": "IBPS",
    "rrb-ntpc": "Railway Recruitment Board",
    "upsc-cds": "UPSC",
    gate: "IIT/IISc",
  };
  return map[slug] ?? "Government of India";
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
