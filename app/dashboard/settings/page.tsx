import SettingsView from "@/components/dashboard/SettingsView";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const { data: { user } } = await createClient().auth.getUser();
  return <SettingsView email={user?.email ?? ""} createdAt={user?.created_at ?? new Date().toISOString()} />;
}
