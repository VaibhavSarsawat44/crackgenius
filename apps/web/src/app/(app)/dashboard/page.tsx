import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@crackgenius/database";
import { evaluateAllExams } from "@crackgenius/eligibility-engine";
import { profileToInput } from "@/lib/profile";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user!.id;

  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: { skills: true, domicileState: true },
  });

  const input = profile ? profileToInput(profile) : null;
  const results = input ? evaluateAllExams(input) : [];
  const eligible = results.filter((r) => r.isEligible);
  const latestResume = await prisma.resume.findFirst({
    where: { userId },
    include: { analyses: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted">Your AI career intelligence overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Profile completeness</p>
          <p className="mt-2 text-3xl font-bold text-primary">{profile?.completeness ?? 0}%</p>
          {(profile?.completeness ?? 0) < 80 && (
            <Link href="/profile" className="mt-3 inline-block text-sm text-primary underline">
              Complete profile →
            </Link>
          )}
        </Card>
        <Card>
          <p className="text-sm text-muted">Eligible exams</p>
          <p className="mt-2 text-3xl font-bold text-accent">{eligible.length}</p>
          <p className="text-xs text-muted">of {results.length} tracked exams</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Resume ATS score</p>
          <p className="mt-2 text-3xl font-bold">
            {latestResume?.analyses[0]?.atsScore ?? "—"}
          </p>
          <Link href="/resume" className="mt-3 inline-block text-sm text-primary underline">
            Analyze resume →
          </Link>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Eligible Exams</h2>
          <Link href="/exams">
            <Button variant="outline" size="sm">View all</Button>
          </Link>
        </div>
        {!input ? (
          <p className="mt-4 text-sm text-muted">
            Add your date of birth and qualifications in Profile to see eligibility.
          </p>
        ) : eligible.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No eligible exams yet. Check rules on Exams page.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {eligible.slice(0, 5).map((e) => (
              <li key={e.examSlug} className="flex items-center justify-between rounded-lg border border-border p-3">
                <span className="font-medium">{e.examName}</span>
                <Badge variant="success">Eligible</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">Quick Actions</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/profile"><Button>Update Profile</Button></Link>
          <Link href="/exams"><Button variant="outline">Check Eligibility</Button></Link>
          <Link href="/resume"><Button variant="outline">Resume Lab</Button></Link>
          <Link href="/predictions"><Button variant="accent">Run Prediction</Button></Link>
        </div>
      </Card>
    </div>
  );
}
