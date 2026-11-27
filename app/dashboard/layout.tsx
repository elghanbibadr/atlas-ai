import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/Sidebar";
import { createClient } from "@/lib/supabase/server";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { data: { user } } = await createClient().auth.getUser();
  if (!user) redirect("/login");
  return <DashboardShell email={user.email ?? ""}>{children}</DashboardShell>;
}
