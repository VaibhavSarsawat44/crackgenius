import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@crackgenius/database";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { calculateCompleteness } from "@/lib/profile";

const updateSchema = z.object({
  dateOfBirth: z.string().optional(),
  category: z.enum(["GENERAL", "OBC", "SC", "ST", "EWS"]).optional(),
  pwdStatus: z.boolean().optional(),
  exServiceman: z.boolean().optional(),
  domicileStateCode: z.string().optional(),
  highestQual: z
    .enum(["TENTH", "TWELFTH", "DIPLOMA", "GRADUATE", "POSTGRADUATE", "PHD"])
    .optional(),
  stream: z.string().optional(),
  graduationYear: z.coerce.number().optional(),
  percentage: z.coerce.number().optional(),
  experienceYears: z.coerce.number().optional(),
  skills: z.array(z.string()).optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: { skills: true, domicileState: true },
  });

  const states = await prisma.state.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ profile, states });
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = updateSchema.parse(await req.json());
    let domicileStateId: string | undefined;

    if (body.domicileStateCode) {
      const state = await prisma.state.findUnique({
        where: { code: body.domicileStateCode },
      });
      domicileStateId = state?.id;
    }

    const existing = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: { skills: true, domicileState: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    if (body.skills) {
      await prisma.profileSkill.deleteMany({ where: { profileId: existing.id } });
      await prisma.profileSkill.createMany({
        data: body.skills.map((name) => ({ profileId: existing.id, name })),
      });
    }

    const updated = await prisma.profile.update({
      where: { userId: session.user.id },
      data: {
        dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
        category: body.category,
        pwdStatus: body.pwdStatus,
        exServiceman: body.exServiceman,
        domicileStateId,
        highestQual: body.highestQual,
        stream: body.stream,
        graduationYear: body.graduationYear,
        percentage: body.percentage,
        experienceYears: body.experienceYears,
      },
      include: { skills: true, domicileState: true },
    });

    const completeness = calculateCompleteness(updated);
    const final = await prisma.profile.update({
      where: { id: updated.id },
      data: { completeness },
      include: { skills: true, domicileState: true },
    });

    return NextResponse.json({ profile: final });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
