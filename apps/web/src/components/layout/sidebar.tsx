"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  User,
  FileText,
  GraduationCap,
  Target,
  Sparkles,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/exams", label: "Exams", icon: GraduationCap },
  { href: "/resume", label: "Resume Lab", icon: FileText },
  { href: "/predictions", label: "Predictions", icon: Target },
  { href: "/action-plan", label: "Action Plan", icon: Sparkles },
  { href: "/preparation", label: "Preparation", icon: BookOpen },
  { href: "/rejections", label: "Rejection Diary", icon: AlertCircle },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-white md:block">
      <div className="border-b border-border p-6">
        <Link href="/dashboard" className="text-xl font-bold text-primary">
          CrackGenius
        </Link>
        <p className="mt-1 text-xs text-muted">Crack Every Exam. Genius Every Step.</p>
      </div>
      <nav className="space-y-1 p-4">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === href || pathname.startsWith(href + "/")
                ? "bg-blue-50 text-primary"
                : "text-slate-600 hover:bg-slate-50"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
