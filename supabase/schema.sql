create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  subject text not null check (char_length(trim(subject)) between 1 and 140),
  requester_name text not null check (char_length(trim(requester_name)) between 1 and 120),
  requester_email text not null check (position('@' in requester_email) > 1),
  category text not null check (category in ('General', 'Technical', 'Billing', 'Other')),
  priority text not null check (priority in ('Low', 'Medium', 'High')),
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved')),
  description text not null check (char_length(trim(description)) between 1 and 5000),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tickets_created_at_idx on public.tickets (created_at desc);
create index if not exists tickets_status_idx on public.tickets (status);

alter table public.tickets enable row level security;
revoke all on public.tickets from anon, authenticated;
