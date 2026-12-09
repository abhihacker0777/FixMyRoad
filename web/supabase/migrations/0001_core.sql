create extension if not exists "pgcrypto";

do $$ begin
  create type public.user_role as enum ('CITIZEN', 'OFFICER', 'ADMIN', 'SUPER_ADMIN');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.hazard_category as enum ('POTHOLE', 'CRACK', 'WATERLOGGING', 'BROKEN_SURFACE', 'CAVE_IN');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.hazard_severity as enum ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.complaint_status as enum ('SUBMITTED', 'VERIFIED', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED', 'REJECTED');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role public.user_role not null default 'CITIZEN',
  ward text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  complaint_code text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  assigned_officer_id uuid references auth.users(id) on delete set null,
  category public.hazard_category not null,
  severity public.hazard_severity not null default 'MEDIUM',
  status public.complaint_status not null default 'SUBMITTED',
  address text not null,
  description text not null,
  latitude double precision not null,
  longitude double precision not null,
  photo_path text,
  blurred_photo_path text,
  resolution_photo_path text,
  resolution_remarks text,
  ai_analysis jsonb,
  sla_deadline timestamptz,
  escalated_at timestamptz,
  resolved_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.complaint_feedback (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid references public.complaints(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_complaints_code on public.complaints(complaint_code);
create index if not exists idx_complaints_user on public.complaints(user_id) where deleted_at is null;
create index if not exists idx_complaints_status on public.complaints(status, deleted_at);
create index if not exists idx_complaints_sla on public.complaints(sla_deadline) where deleted_at is null and status <> 'RESOLVED';
create index if not exists idx_audit_logs_complaint on public.audit_logs(complaint_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.complaints enable row level security;
alter table public.complaint_feedback enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.is_staff(uid uuid)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role in ('OFFICER', 'ADMIN', 'SUPER_ADMIN')
  );
$$;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_staff(auth.uid()));

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Citizens can read own or public complaints" on public.complaints;
create policy "Citizens can read own or public complaints" on public.complaints
  for select using (deleted_at is null and (auth.uid() = user_id or public.is_staff(auth.uid())));

drop policy if exists "Authenticated users can create complaints" on public.complaints;
create policy "Authenticated users can create complaints" on public.complaints
  for insert with check (auth.uid() = user_id);

drop policy if exists "Staff can update complaints" on public.complaints;
create policy "Staff can update complaints" on public.complaints
  for update using (public.is_staff(auth.uid()));

drop policy if exists "Complaint owners can submit feedback" on public.complaint_feedback;
create policy "Complaint owners can submit feedback" on public.complaint_feedback
  for insert with check (auth.uid() = user_id);

drop policy if exists "Owners and staff can read feedback" on public.complaint_feedback;
create policy "Owners and staff can read feedback" on public.complaint_feedback
  for select using (auth.uid() = user_id or public.is_staff(auth.uid()));

drop policy if exists "Staff can read audit logs" on public.audit_logs;
create policy "Staff can read audit logs" on public.audit_logs
  for select using (public.is_staff(auth.uid()));

drop policy if exists "Authenticated actors can append audit logs" on public.audit_logs;
create policy "Authenticated actors can append audit logs" on public.audit_logs
  for insert with check (auth.uid() is not null);
