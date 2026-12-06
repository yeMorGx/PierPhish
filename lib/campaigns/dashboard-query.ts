import type { SupabaseClient } from "@supabase/supabase-js";
import type { Campaign } from "@/components/dashboard/types";

const dashboardColumns =
  "id,name,company_id,status,launch_date,synced_at,stats";

export async function selectDashboardCampaigns(
  client: SupabaseClient,
  workspaceId: string,
  orderBy: "launch_date" | "synced_at",
) {
  const select = (columns: string) =>
    client
      .from("beephish_campaigns")
      .select(columns)
      .eq("workspace_id", workspaceId)
      .order(orderBy, { ascending: false })
      .overrideTypes<Campaign[], { merge: false }>();

  const result = await select(`${dashboardColumns},is_test`);
  // Installations without the test flag still use the name-based filter.
  if (result.error?.code === "42703") return select(dashboardColumns);
  return result;
}
