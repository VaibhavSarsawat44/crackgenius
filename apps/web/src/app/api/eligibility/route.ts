import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@crackgenius/database";
import { evaluateAllExams } from "@crackgenius/eligibility-engine";
import { profileToInput } from "@/lib/profile";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: { skills: true, domicileState: true },
  });

  const input = profile ? profileToInput(profile) : null;
  if (!input) {
    return NextResponse.json(
      { error: "Complete your profile first (date of birth required)" },
      { status: 400 }
    );
  }

  const results = evaluateAllExams(input);
  const exams = await prisma.exam.findMany({
    where: { slug: { in: results.map((r) => r.examSlug) } },
  });
  const examMap = new Map(exams.map((e) => [e.slug, e.id]));

  for (const r of results) {
    const examId = examMap.get(r.examSlug);
    if (!examId) continue;
    await prisma.eligibilityResult.create({
      data: {
        userId: session.user.id,
        examId,
        isEligible: r.isEligible,
        confidence: r.confidence,
        passedRules: JSON.parse(JSON.stringify(r.passedRules)),
        failedRules: JSON.parse(JSON.stringify(r.failedRules)),
      },
    });
  }

  return NextResponse.json({ results });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: { skills: true, domicileState: true },
  });

  const input = profile ? profileToInput(profile) : null;
  if (input) {
    const live = evaluateAllExams(input);
    return NextResponse.json({ results: live, source: "live" });
  }

  const stored = await prisma.eligibilityResult.findMany({
    where: { userId: session.user.id },
    include: { exam: true },
    orderBy: { computedAt: "desc" },
    take: 20,
  });

  return NextResponse.json({ results: stored, source: "stored" });
}
