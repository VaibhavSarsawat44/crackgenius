import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@crackgenius/database";
import { evaluateAllExams } from "@crackgenius/eligibility-engine";
import { profileToInput } from "@/lib/profile";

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
  const eligibility = input ? evaluateAllExams(input) : [];
  const topEligible = eligibility.filter((e) => e.isEligible).slice(0, 3);

  const latestResume = await prisma.resume.findFirst({
    where: { userId: session.user.id },
    include: { analyses: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  const actionPlan: {
    type: string;
    title: string;
    description: string;
    priority: "high" | "medium" | "low";
  }[] = [];

  if ((profile?.completeness ?? 0) < 80) {
    actionPlan.push({
      type: "profile",
      title: "Complete your profile",
      description: "Add DOB, qualification, and skills to unlock accurate eligibility.",
      priority: "high",
    });
  }

  for (const exam of eligibility.filter((e) => !e.isEligible).slice(0, 2)) {
    const reason = exam.failedRules[0]?.reason ?? exam.failedRules[0]?.humanText;
    actionPlan.push({
      type: "eligibility",
      title: `Fix eligibility for ${exam.examName}`,
      description: reason ?? "Review notification criteria",
      priority: "high",
    });
  }

  const analysis = latestResume?.analyses[0];
  if (analysis) {
    const suggestions = analysis.suggestions as string[];
    const missing = analysis.missingSkills as string[];
    if (Number(analysis.atsScore) < 70) {
      actionPlan.push({
        type: "resume",
        title: "Improve resume ATS score",
        description: suggestions[0] ?? "Add quantified achievements and clear sections",
        priority: "high",
      });
    }
    if (missing.length > 0) {
      actionPlan.push({
        type: "skills",
        title: "Add missing skills",
        description: `Learn: ${missing.join(", ")}`,
        priority: "medium",
      });
    }
  }

  for (const exam of topEligible) {
    actionPlan.push({
      type: "prep",
      title: `Start ${exam.examName} preparation`,
      description: "Track syllabus in Preparation Hub and run prediction weekly.",
      priority: "medium",
    });
  }

  actionPlan.push({
    type: "course",
    title: "Recommended courses",
    description: "SSC CGL Foundation · Banking PO Reasoning · RRB NTPC General Awareness",
    priority: "low",
  });

  return NextResponse.json({ actionPlan, eligibleExams: topEligible });
}
