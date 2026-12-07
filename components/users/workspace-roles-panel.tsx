"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  builtinPermissions,
  builtinRoleKeys,
  builtinRoleNames,
  permissionGroups,
  type WorkspaceAccessRole,
  type WorkspacePermission,
} from "@/lib/workspace-permissions";

export const defaultWorkspaceRoles: WorkspaceAccessRole[] = builtinRoleKeys.map(
  (key) => ({
    key,
    name: builtinRoleNames[key],
    permissions: builtinPermissions(key),
  }),
);

export function workspaceRolesUrl(workspaceId: string) {
  return `/api/admin/workspace-roles?workspaceId=${encodeURIComponent(workspaceId)}`;
}

export function readDemoRoles(workspaceId: string): WorkspaceAccessRole[] {
  const value = window.localStorage.getItem(`piersec-roles:${workspaceId}`);
  if (!value) return defaultWorkspaceRoles;
  try {
    return JSON.parse(value) as WorkspaceAccessRole[];
  } catch {
    return defaultWorkspaceRoles;
  }
}

type Props = {
  workspaceId: string;
  localMode: boolean;
  getAccessToken: () => Promise<string | null>;
  onSaved: () => void;
};

export function WorkspaceRolesPanel({
  workspaceId,
  localMode,
  getAccessToken,
  onSaved,
}: Props) {
  const [roles, setRoles] = useState<WorkspaceAccessRole[] | null>(null);
  const [draft, setDraft] = useState<WorkspaceAccessRole | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const draftLocked = draft?.key === "owner";
  const standardRole = Boolean(draft?.key && !draft.key.startsWith("custom:"));
  const current = roles?.find(({ key }) => key === draft?.key);
  const changed =
    !current ||
    current.name !== draft?.name ||
    current.permissions.length !== draft?.permissions.length ||
    current.permissions.some(
      (permission) => !draft?.permissions.includes(permission),
    );

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        let nextRoles: WorkspaceAccessRole[];
        if (localMode) nextRoles = readDemoRoles(workspaceId);
        else {
          const token = await getAccessToken();
          if (!token) throw new Error("Sua sessão expirou. Entre novamente.");
          const result = await fetch(workspaceRolesUrl(workspaceId), {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          });
          const body = (await result.json()) as {
            roles?: WorkspaceAccessRole[];
            error?: string;
          };
          if (!result.ok || !body.roles)
            throw new Error(
              body.error ?? "Não foi possível carregar os cargos.",
            );
          nextRoles = body.roles;
        }
        if (!controller.signal.aborted) {
          setRoles(nextRoles);
          setDraft(nextRoles[1] ?? nextRoles[0] ?? null);
        }
      } catch (cause) {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Não foi possível carregar os cargos.",
          );
      }
    }
    void load();
    return () => controller.abort();
  }, [getAccessToken, localMode, workspaceId]);

  function select(next: WorkspaceAccessRole) {
    setError("");
    setNotice("");
    setDraft(next);
  }

  function toggle(permission: WorkspacePermission) {
    if (!draft) return;
    const next = new Set(draft.permissions);
    if (next.has(permission)) {
      next.delete(permission);
      if (permission === "companies.read") {
        next.delete("companies.write");
        next.delete("companies.delete");
      }
      if (permission === "reports.read") next.delete("reports.export");
    } else {
      next.add(permission);
      if (permission === "companies.write" || permission === "companies.delete")
        next.add("companies.read");
      if (permission === "reports.export") next.add("reports.read");
    }
    setDraft({ ...draft, permissions: [...next] });
    setNotice("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || !roles || draftLocked || !changed || saving) return;
    const name = draft.name.trim();
    if (name.length < 2) {
      setError("Informe um nome com pelo menos dois caracteres.");
      return;
    }
    if (
      roles.some(
        (role) =>
          role.key !== draft.key &&
          role.name.toLocaleLowerCase("pt-BR") ===
            name.toLocaleLowerCase("pt-BR"),
      )
    ) {
      setError("Já existe um cargo com esse nome.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      let saved: WorkspaceAccessRole;
      if (localMode)
        saved = {
          ...draft,
          name,
          key: draft.key || `custom:${crypto.randomUUID()}`,
        };
      else {
        const token = await getAccessToken();
        if (!token) throw new Error("Sua sessão expirou. Entre novamente.");
        const result = await fetch(workspaceRolesUrl(workspaceId), {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            key: draft.key || undefined,
            name,
            permissions: draft.permissions,
          }),
        });
        const body = (await result.json()) as {
          role?: WorkspaceAccessRole;
          error?: string;
        };
        if (!result.ok || !body.role)
          throw new Error(body.error ?? "Não foi possível salvar o cargo.");
        saved = body.role;
      }
      const next = current
        ? roles.map((role) => (role.key === saved.key ? saved : role))
        : [...roles, saved];
      if (localMode)
        window.localStorage.setItem(
          `piersec-roles:${workspaceId}`,
          JSON.stringify(next),
        );
      setRoles(next);
      setDraft(saved);
      setNotice("Cargo salvo.");
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar o cargo.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (!roles) {
    return error ? (
      <p role="alert">{error}</p>
    ) : (
      <p role="status">Carregando cargos…</p>
    );
  }

  return (
    <div className="users-roles-layout">
      <div className="users-roles-mobile-picker">
        <label>
          Cargo
          <select
            value={draft?.key ?? ""}
            disabled={saving}
            onChange={(event) => {
              const next = roles.find(({ key }) => key === event.target.value);
              if (next) select(next);
            }}
          >
            {draft?.key === "" && <option value="">Novo cargo</option>}
            {roles.map(({ key, name }) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="users-role-button"
          disabled={saving}
          onClick={() => select({ key: "", name: "", permissions: [] })}
        >
          Novo cargo
        </button>
      </div>
      <div className="users-roles-list" aria-label="Cargos do workspace">
        {roles.map((role) => (
          <button
            type="button"
            key={role.key}
            aria-pressed={draft?.key === role.key}
            disabled={saving}
            onClick={() => select(role)}
          >
            {role.name}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={draft?.key === ""}
          disabled={saving}
          onClick={() => select({ key: "", name: "", permissions: [] })}
        >
          Novo cargo
        </button>
      </div>
      {draft && (
        <form
          className="users-roles-form"
          onSubmit={(event) => void save(event)}
        >
          {standardRole ? (
            <h3 className="users-roles-standard-name m-0 text-base font-semibold">
              {draft.name}
            </h3>
          ) : (
            <label className="grid gap-1 text-sm">
              Nome do cargo
              <input
                value={draft.name}
                maxLength={60}
                disabled={saving}
                onChange={(event) =>
                  setDraft({ ...draft, name: event.target.value })
                }
              />
            </label>
          )}
          {permissionGroups.map(({ label, permissions }) => (
            <fieldset
              className="users-roles-permissions"
              key={label}
              disabled={draftLocked || saving}
            >
              <legend>{label}</legend>
              {permissions.map(([permission, title]) => (
                <label key={permission}>
                  <input
                    type="checkbox"
                    checked={draft.permissions.includes(permission)}
                    onChange={() => toggle(permission)}
                  />
                  {title}
                </label>
              ))}
            </fieldset>
          ))}
          {draftLocked ? (
            <p className="text-sm text-[var(--text-muted)]">
              O Proprietário mantém o acesso necessário para administrar o
              workspace e recuperar permissões.
            </p>
          ) : (
            <>
              {error && (
                <p className="text-sm" role="alert">
                  {error}
                </p>
              )}
              {notice && (
                <p className="text-sm" role="status">
                  {notice}
                </p>
              )}
              <button
                className="users-role-button w-fit"
                type="submit"
                disabled={saving || !changed}
              >
                {saving ? "Salvando…" : "Salvar cargo"}
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}
