import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  GraduationCap,
  FileText,
  Target,
  Shield,
  Sparkles,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-xl font-bold text-primary">CrackGenius</span>
          <div className="flex gap-3">
            <Link href="/login">
              <Button variant="outline">Login</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started Free</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <p className="mb-4 text-sm font-medium uppercase tracking-wide text-accent">
          AI Government Career OS
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-6xl">
          Crack Every Exam.
          <br />
          <span className="text-primary">Genius Every Step.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
          Discover eligible exams, analyze your resume, predict rejection risks, and get
          a personalized action plan — built for Indian government exam aspirants.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/register">
            <Button size="lg">Start Free — Build Profile</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">
              I have an account
            </Button>
          </Link>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: GraduationCap,
              title: "Exam Eligibility",
              desc: "SSC, Banking, Railway, UPSC & more — with category-wise age rules",
            },
            {
              icon: FileText,
              title: "Resume Analyzer",
              desc: "ATS score, missing skills, formatting & HR perception",
            },
            {
              icon: Target,
              title: "Selection Predictor",
              desc: "Stage-wise risk, cut-off probability & competition index",
            },
            {
              icon: Shield,
              title: "Rejection Recovery",
              desc: "Track rejections, find patterns, improve systematically",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <Card key={title}>
              <Icon className="mb-3 h-8 w-8 text-primary" />
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted">
        <Sparkles className="mx-auto mb-2 h-5 w-5 text-accent" />
        © {new Date().getFullYear()} CrackGenius. Not affiliated with any government body.
      </footer>
    </div>
  );
}
