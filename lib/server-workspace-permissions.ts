import type { SupabaseClient } from "@supabase/supabase-js";
import {
  builtinPermissions,
  builtinRoleKeys,
  builtinRoleNames,
  type WorkspaceAccessRole,
  type WorkspacePermission,
} from "@/lib/workspace-permissions";

export async function listWorkspaceRoles(
  client: SupabaseClient,
  workspaceId: string,
) {
  const { data, error } = await client
    .from("pierphish_workspace_roles")
    .select("key,name,permissions")
    .eq("workspace_id", workspaceId)
    .order("name");
  const saved = (data ?? []) as WorkspaceAccessRole[];
  return {
    error,
    roles: [
      ...builtinRoleKeys.map(
        (key) =>
          saved.find((role) => role.key === key) ?? {
            key,
            name: builtinRoleNames[key],
            permissions: builtinPermissions(key),
          },
      ),
      ...saved.filter(({ key }) => key.startsWith("custom:")),
    ],
  };
}

export async function workspaceMemberPermissions(
  client: SupabaseClient,
  workspaceId: string,
  userId: string | null,
  legacyRole?: string,
) {
  const { data, error } = await (userId
    ? client.rpc("pierphish_member_permissions", {
        p_workspace_id: workspaceId,
        p_user_id: userId,
      })
    : client.rpc("pierphish_my_permissions", { p_workspace_id: workspaceId }));
  if (error?.code === "PGRST202" && legacyRole !== undefined) {
    return { permissions: builtinPermissions(legacyRole), error: null };
  }
  return { permissions: (data ?? []) as WorkspacePermission[], error };
}
