export const permissionGroups = [
  {
    label: "O que pode ver",
    permissions: [
      ["companies.read", "Ver empresas"],
      ["reports.read", "Ver dados de relatórios"],
      ["audit.read", "Ver auditoria"],
    ],
  },
  {
    label: "O que pode fazer",
    permissions: [
      ["companies.write", "Cadastrar e editar empresas"],
      ["companies.delete", "Excluir empresas"],
      ["reports.export", "Exportar apresentações"],
      ["users.invite", "Convidar pessoas"],
      ["users.assign", "Atribuir cargos personalizados"],
    ],
  },
] as const;

export type WorkspacePermission =
  (typeof permissionGroups)[number]["permissions"][number][0];

export const workspacePermissions = permissionGroups.flatMap(
  ({ permissions }) => permissions.map(([permission]) => permission),
);

export const builtinRoleNames = {
  owner: "Proprietário",
  admin: "Administrador",
  analyst: "Analista",
  viewer: "Visualizador",
} as const;

export const builtinRoleKeys = Object.keys(builtinRoleNames) as Array<
  keyof typeof builtinRoleNames
>;

const readerPermissions = [
  "companies.read",
  "reports.read",
  "reports.export",
] as const;

export function builtinPermissions(role: string): WorkspacePermission[] {
  if (role === "owner") return [...workspacePermissions];
  if (role === "admin")
    return [
      ...readerPermissions,
      "audit.read",
      "companies.write",
      "companies.delete",
      "users.invite",
    ];
  if (role === "analyst" || role === "viewer") return [...readerPermissions];
  return [];
}

export type WorkspaceAccessRole = {
  key: string;
  name: string;
  permissions: WorkspacePermission[];
};
