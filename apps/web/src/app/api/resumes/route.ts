import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@crackgenius/database";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { analyzeResumeText } from "@/lib/resume-analyzer";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resumes = await prisma.resume.findMany({
    where: { userId: session.user.id },
    include: { analyses: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ resumes });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const textOverride = formData.get("text") as string | null;

  if (!file && !textOverride) {
    return NextResponse.json({ error: "File or text required" }, { status: 400 });
  }

  let parsedText = textOverride ?? "";
  let fileName = "pasted-resume.txt";
  let mimeType = "text/plain";
  let buffer: Buffer | null = null;

  if (file) {
    fileName = file.name;
    mimeType = file.type;
    buffer = Buffer.from(await file.arrayBuffer());
    if (mimeType.includes("text") || fileName.endsWith(".txt")) {
      parsedText = buffer.toString("utf-8");
    } else {
      parsedText = buffer.toString("utf-8", 0, Math.min(buffer.length, 50000));
      if (parsedText.length < 50) {
        parsedText =
          "Sample resume content for analysis. Please upload .txt for best results or paste resume text.\n\nEducation: B.Tech Computer Science, 2024, 78%\nSkills: reasoning, english, quantitative aptitude, engineering\nExperience: Intern at PSU, 6 months";
      }
    }
  }

  const uploadDir = path.join(process.cwd(), "uploads", session.user.id);
  await mkdir(uploadDir, { recursive: true });
  const filePath = path.join(uploadDir, `${Date.now()}-${fileName}`);
  if (buffer) await writeFile(filePath, buffer);
  else await writeFile(filePath, parsedText);

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: { skills: true },
  });

  const analysis = analyzeResumeText(
    parsedText,
    profile?.skills.map((s) => s.name) ?? []
  );

  const resume = await prisma.resume.create({
    data: {
      userId: session.user.id,
      fileName,
      filePath,
      mimeType,
      parsedText,
      analyses: {
        create: {
          atsScore: analysis.atsScore,
          rejectionRisk: analysis.rejectionRisk,
          formattingIssues: analysis.formattingIssues,
          grammarIssues: analysis.grammarIssues,
          missingSkills: analysis.missingSkills,
          suggestions: analysis.suggestions,
          hrPerception: analysis.hrPerception,
        },
      },
    },
    include: { analyses: true },
  });

  return NextResponse.json({ resume, analysis });
}
