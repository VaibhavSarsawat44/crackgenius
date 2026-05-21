import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@crackgenius/database";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const slug = new URL(req.url).searchParams.get("exam") ?? "ssc-cgl";
  const exam = await prisma.exam.findUnique({
    where: { slug },
    include: { syllabus: { orderBy: { order: "asc" } } },
  });

  if (!exam) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 });
  }

  const progress = await prisma.userSyllabusProgress.findMany({
    where: { userId: session.user.id, topic: { examId: exam.id } },
  });

  const progressMap = new Map(progress.map((p) => [p.topicId, p.completed]));

  const topics = exam.syllabus.map((t) => ({
    ...t,
    completed: progressMap.get(t.id) ?? false,
  }));

  const completed = topics.filter((t) => t.completed).length;
  const percent = topics.length ? Math.round((completed / topics.length) * 100) : 0;

  return NextResponse.json({ exam, topics, percent });
}

const toggleSchema = z.object({
  topicId: z.string(),
  completed: z.boolean(),
});

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = toggleSchema.parse(await req.json());

  const progress = await prisma.userSyllabusProgress.upsert({
    where: {
      userId_topicId: { userId: session.user.id, topicId: body.topicId },
    },
    create: {
      userId: session.user.id,
      topicId: body.topicId,
      completed: body.completed,
    },
    update: { completed: body.completed },
  });

  return NextResponse.json({ progress });
}
