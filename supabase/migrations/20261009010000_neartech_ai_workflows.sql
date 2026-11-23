-- Workspace items for customer handoff and internal task tracking.
alter table public.neartech_ai_workspace_items
  drop constraint if exists neartech_ai_workspace_items_item_type_check;

alter table public.neartech_ai_workspace_items
  drop constraint if exists neartech_ai_workspace_item_type_matches_product;

alter table public.neartech_ai_workspace_items
  add constraint neartech_ai_workspace_items_item_type_check
  check (item_type in ('faq', 'ticket', 'lead', 'document', 'task', 'metric'));

alter table public.neartech_ai_workspace_items
  add constraint neartech_ai_workspace_item_type_matches_product check (
    (product_slug = 'customer-service' and item_type in ('faq', 'ticket')) or
    (product_slug = 'sales-assistant' and item_type = 'lead') or
    (product_slug = 'internal-assistant' and item_type in ('document', 'task')) or
    (product_slug = 'data-analyst' and item_type = 'metric')
  );
