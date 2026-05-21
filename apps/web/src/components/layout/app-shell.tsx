import { Sidebar } from "./sidebar";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 border-b border-border bg-white/80 px-6 py-4 backdrop-blur">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Welcome back, {user.name ?? user.email}</p>
          </div>
        </header>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
