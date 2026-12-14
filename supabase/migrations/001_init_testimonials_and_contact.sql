-- ============================================================================
-- Omar Said Portfolio — Testimonials, Moderation Tokens & Contact Schema
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Testimonials Table (Private table; never directly readable by anon)
create table if not exists public.testimonials (
    id uuid primary key default gen_random_uuid(),
    client_name text not null check (char_length(trim(client_name)) between 2 and 100),
    client_email text not null check (char_length(trim(client_email)) between 5 and 160),
    message text not null check (char_length(trim(message)) between 10 and 1000),
    status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
    submitter_ip_hash text,
    created_at timestamptz not null default now(),
    reviewed_at timestamptz
);

create index if not exists idx_testimonials_status_created
    on public.testimonials (status, created_at desc);

create index if not exists idx_testimonials_ip_created
    on public.testimonials (submitter_ip_hash, created_at desc);

-- Enable strict Row Level Security; lock down raw table from public roles
alter table public.testimonials enable row level security;
revoke all on public.testimonials from anon, authenticated;

-- 2. Public View exposing ONLY approved client_name & message (NO emails, NO IPs)
grant usage on schema public to anon, authenticated;

create or replace view public.public_approved_testimonials
with (security_invoker = false) as
select
    id,
    client_name,
    message,
    created_at
from public.testimonials
where status = 'approved';

grant select on public.public_approved_testimonials to anon, authenticated;

-- 3. Single-Use Expiring Moderation Tokens Table (Server-only)
create table if not exists public.testimonial_moderation_tokens (
    id uuid primary key default gen_random_uuid(),
    testimonial_id uuid not null references public.testimonials(id) on delete cascade,
    action text not null check (action in ('approve', 'reject')),
    token_hash text not null unique,
    expires_at timestamptz not null,
    used_at timestamptz,
    created_at timestamptz not null default now()
);

create index if not exists idx_moderation_tokens_testimonial
    on public.testimonial_moderation_tokens (testimonial_id);

alter table public.testimonial_moderation_tokens enable row level security;
revoke all on public.testimonial_moderation_tokens from anon, authenticated;

-- 4. Contact Messages Table (Server-only)
create table if not exists public.contact_messages (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(trim(name)) between 2 and 100),
    email text not null check (char_length(trim(email)) between 5 and 160),
    subject text not null check (char_length(trim(subject)) between 3 and 140),
    message text not null check (char_length(trim(message)) between 10 and 2000),
    submitter_ip_hash text,
    created_at timestamptz not null default now()
);

create index if not exists idx_contact_ip_created
    on public.contact_messages (submitter_ip_hash, created_at desc);

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;



-- العرض العام للقراءة فقط
revoke all on public.public_approved_testimonials from anon, authenticated;
grant select on public.public_approved_testimonials to anon, authenticated;

-- صلاحيات الـ Edge Functions
grant select, insert, update, delete on
    public.testimonials,
    public.testimonial_moderation_tokens,
    public.contact_messages
to service_role;