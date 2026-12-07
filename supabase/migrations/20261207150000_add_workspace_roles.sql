create table public.pierphish_workspace_roles (
  workspace_id uuid not null references public.pierphish_workspaces(id) on delete cascade,
  key text not null check (key in ('admin', 'analyst', 'viewer') or key ~ '^custom:[a-f0-9-]{36}$'),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  permissions text[] not null check (
    array_position(permissions, null) is null
    and permissions <@ array['companies.read','companies.write','companies.delete','reports.read','reports.export','audit.read','users.invite','users.assign']::text[]
    and (not (permissions && array['companies.write','companies.delete']::text[]) or 'companies.read' = any(permissions))
    and (not 'reports.export' = any(permissions) or 'reports.read' = any(permissions))
  ),
  primary key (workspace_id, key)
);

alter table public.pierphish_workspace_roles enable row level security;
revoke all on public.pierphish_workspace_roles from public, anon, authenticated;
grant select, insert, update, delete on public.pierphish_workspace_roles to service_role;

create unique index on public.pierphish_workspace_roles (workspace_id, lower(btrim(name)));

alter table public.pierphish_workspace_members
  add column custom_role_key text,
  add constraint pierphish_workspace_members_custom_role_fk
    foreign key (workspace_id, custom_role_key)
    references public.pierphish_workspace_roles(workspace_id, key),
  add constraint pierphish_workspace_members_custom_role_base
    check (custom_role_key is null or (role = 'viewer' and custom_role_key like 'custom:%'));

create index on public.pierphish_workspace_members (workspace_id, custom_role_key)
  where custom_role_key is not null;

create function public.pierphish_member_permissions(p_workspace_id uuid, p_user_id uuid)
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select coalesce(r.permissions, case m.role
      when 'owner' then array['companies.read','companies.write','companies.delete','reports.read','reports.export','audit.read','users.invite','users.assign']::text[]
      when 'admin' then array['companies.read','companies.write','companies.delete','reports.read','reports.export','audit.read','users.invite']::text[]
      else array['companies.read','reports.read','reports.export']::text[]
    end)
    from public.pierphish_workspace_members m
    left join public.pierphish_workspace_roles r
      on r.workspace_id = m.workspace_id and r.key = coalesce(m.custom_role_key, m.role)
    where m.workspace_id = p_workspace_id and m.user_id = p_user_id and m.status = 'active'
  ), array[]::text[]);
$$;

revoke all on function public.pierphish_member_permissions(uuid, uuid) from public, anon, authenticated;
grant execute on function public.pierphish_member_permissions(uuid, uuid) to service_role;

create function public.pierphish_my_permissions(p_workspace_id uuid)
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select public.pierphish_member_permissions(p_workspace_id, (select auth.uid()));
$$;

revoke all on function public.pierphish_my_permissions(uuid) from public, anon;
grant execute on function public.pierphish_my_permissions(uuid) to authenticated;

create or replace function public.can_view_pierphish_workspace_data(p_workspace_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    (select auth.jwt() ->> 'email') = 'admin@teste.com'
    or (select auth.jwt() -> 'app_metadata' ->> 'is_admin') = 'true'
    or (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','owner','super_admin'),
    false
  )
  or exists (
    select 1 from public.internal_admins a where a.user_id = (select auth.uid())
  )
  or 'reports.read' = any(public.pierphish_my_permissions(p_workspace_id));
$$;
