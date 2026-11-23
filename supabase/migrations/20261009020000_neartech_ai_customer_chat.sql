-- Public customer conversations are written through the Edge Function only.
-- Authenticated workspace owners may read their own conversations.
create table if not exists public.neartech_ai_customer_conversations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  guest_token_hash text not null,
  guest_name text not null check (char_length(guest_name) between 1 and 80),
  status text not null default 'ai' check (status in ('ai', 'waiting_admin', 'admin_active', 'closed')),
  last_message text not null default '',
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists neartech_ai_customer_conversations_owner_idx
  on public.neartech_ai_customer_conversations (owner_id, last_message_at desc);

create unique index if not exists neartech_ai_customer_conversations_id_owner_idx
  on public.neartech_ai_customer_conversations (id, owner_id);

create table if not exists public.neartech_ai_customer_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.neartech_ai_customer_conversations(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  sender text not null check (sender in ('user', 'ai', 'admin', 'system')),
  content text not null check (char_length(content) between 1 and 4000),
  created_at timestamptz not null default now(),
  constraint neartech_ai_customer_messages_conversation_owner_fk
    foreign key (conversation_id, owner_id)
    references public.neartech_ai_customer_conversations(id, owner_id)
    on delete cascade
);

create index if not exists neartech_ai_customer_messages_thread_idx
  on public.neartech_ai_customer_messages (conversation_id, created_at, id);

alter table public.neartech_ai_customer_conversations enable row level security;
alter table public.neartech_ai_customer_messages enable row level security;

revoke all on public.neartech_ai_customer_conversations from anon, authenticated;
revoke all on public.neartech_ai_customer_messages from anon, authenticated;
grant select on public.neartech_ai_customer_conversations to authenticated;
grant select on public.neartech_ai_customer_messages to authenticated;

create policy "AI customer owners can read conversations"
  on public.neartech_ai_customer_conversations for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "AI customer owners can read messages"
  on public.neartech_ai_customer_messages for select to authenticated
  using (owner_id = (select auth.uid()));
