-- Data aplikasi AI tersimpan per akun Supabase Auth dan per produk.
create table if not exists public.neartech_ai_workspace_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  product_slug text not null check (product_slug in ('customer-service', 'sales-assistant', 'internal-assistant', 'data-analyst')),
  item_type text not null check (item_type in ('faq', 'lead', 'document', 'metric')),
  title text not null check (char_length(title) between 1 and 200),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint neartech_ai_workspace_item_type_matches_product check (
    (product_slug = 'customer-service' and item_type = 'faq') or
    (product_slug = 'sales-assistant' and item_type = 'lead') or
    (product_slug = 'internal-assistant' and item_type = 'document') or
    (product_slug = 'data-analyst' and item_type = 'metric')
  )
);

create index if not exists neartech_ai_workspace_owner_product_idx
  on public.neartech_ai_workspace_items (owner_id, product_slug, created_at desc);

alter table public.neartech_ai_workspace_items enable row level security;
grant select, insert, update, delete on public.neartech_ai_workspace_items to authenticated;

create policy "AI workspace owners can read their items"
  on public.neartech_ai_workspace_items for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "AI workspace owners can add their items"
  on public.neartech_ai_workspace_items for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "AI workspace owners can edit their items"
  on public.neartech_ai_workspace_items for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "AI workspace owners can delete their items"
  on public.neartech_ai_workspace_items for delete to authenticated
  using (owner_id = (select auth.uid()));
