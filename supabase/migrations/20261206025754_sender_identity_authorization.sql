-- Foundation only: these records do not authorize campaign dispatch.
create table public.pierphish_sender_identities (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.pierphish_workspaces(id) on delete restrict,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 120),
  domain text not null check (
    char_length(domain) between 1 and 253
    and domain = lower(domain)
    and domain ~ '^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$'
    and domain !~ '\.\.'
  ),
  status text not null default 'pending' check (status in ('pending', 'verified', 'revoked')),
  verification_method text,
  evidence_reference text,
  verified_at timestamptz,
  revoked_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (workspace_id, id),
  check (status <> 'verified' or (verified_at is not null and verification_method is not null and evidence_reference is not null)),
  check (status <> 'revoked' or revoked_at is not null),
  check (evidence_reference is null or char_length(btrim(evidence_reference)) between 1 and 512),
  check (verification_method is null or char_length(btrim(verification_method)) between 1 and 80)
);

create index pierphish_sender_identities_workspace_idx
  on public.pierphish_sender_identities(workspace_id, created_at desc);

create table public.pierphish_sender_scope_authorizations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.pierphish_workspaces(id) on delete restrict,
  identity_id uuid not null,
  evidence_reference text not null check (char_length(btrim(evidence_reference)) between 1 and 512),
  scope_reference text not null check (char_length(btrim(scope_reference)) between 1 and 512),
  valid_from timestamptz not null,
  valid_until timestamptz not null check (valid_until > valid_from),
  status text not null default 'pending' check (status in ('pending', 'approved', 'revoked')),
  revoked_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (workspace_id, identity_id)
    references public.pierphish_sender_identities(workspace_id, id) on delete restrict,
  check (status <> 'revoked' or revoked_at is not null)
);

create index pierphish_sender_scope_authorizations_workspace_idx
  on public.pierphish_sender_scope_authorizations(workspace_id, identity_id);

alter table public.pierphish_sender_identities enable row level security;
alter table public.pierphish_sender_scope_authorizations enable row level security;
revoke all on public.pierphish_sender_identities from public, anon, authenticated;
revoke all on public.pierphish_sender_scope_authorizations from public, anon, authenticated;
grant all on public.pierphish_sender_identities to service_role;
grant all on public.pierphish_sender_scope_authorizations to service_role;

comment on table public.pierphish_sender_identities is
  'Server-side foundation only; a verified row alone does not authorize campaign dispatch.';
comment on table public.pierphish_sender_scope_authorizations is
  'Server-side foundation only; scope must be revalidated before any future dispatch.';
