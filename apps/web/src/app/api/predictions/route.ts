import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@crackgenius/database";
import { evaluateExam, EXAM_DEFINITIONS } from "@crackgenius/eligibility-engine";
import { profileToInput } from "@/lib/profile";
import { computePrediction } from "@/lib/prediction";

const schema = z.object({ examSlug: z.string() });

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { examSlug } = schema.parse(await req.json());
  const examDef = EXAM_DEFINITIONS.find((e) => e.slug === examSlug);
  if (!examDef) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: { skills: true, domicileState: true },
  });

  const input = profile ? profileToInput(profile) : null;
  if (!input) {
    return NextResponse.json({ error: "Complete profile first" }, { status: 400 });
  }

  const eligibility = evaluateExam(examDef, input);

  const latestResume = await prisma.resume.findFirst({
    where: { userId: session.user.id },
    include: { analyses: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });

  const atsScore = latestResume?.analyses[0]?.atsScore ?? 50;

  const exam = await prisma.exam.findUnique({ where: { slug: examSlug } });
  let syllabusProgress = 0;
  if (exam) {
    const topics = await prisma.syllabusTopic.count({ where: { examId: exam.id } });
    const done = await prisma.userSyllabusProgress.count({
      where: { userId: session.user.id, completed: true, topic: { examId: exam.id } },
    });
    if (topics > 0) syllabusProgress = Math.round((done / topics) * 100);
  }

  const prediction = computePrediction(
    eligibility,
    atsScore,
    syllabusProgress,
    input.experienceYears
  );

  if (exam) {
    await prisma.prediction.create({
      data: {
        userId: session.user.id,
        examId: exam.id,
        overallChance: prediction.overallChance,
        stageRisks: JSON.parse(JSON.stringify(prediction.stageRisks)),
        cutoffProbability: prediction.cutoffProbability,
        competitionIndex: prediction.competitionIndex,
        factors: JSON.parse(JSON.stringify(prediction.factors)),
      },
    });
  }

  return NextResponse.json({ prediction, eligibility });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const predictions = await prisma.prediction.findMany({
    where: { userId: session.user.id },
    include: { exam: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return NextResponse.json({ predictions });
}
