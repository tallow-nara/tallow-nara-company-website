create table public.catalog_products (
  id text primary key default gen_random_uuid()::text,
  slug text unique not null,
  published boolean not null default false,
  sort_order integer not null default 0,
  shared jsonb not null default '{}',
  translations jsonb not null default '{}'
);
create table public.catalog_variants (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.catalog_products(id),
  sku text unique not null,
  label text not null,
  label_en text not null default '',
  price integer not null check (price between 1 and 100000000),
  weight_grams integer not null check (weight_grams between 1 and 100000),
  stock integer not null check (stock >= 0),
  reserved integer not null default 0 check (reserved between 0 and stock),
  active boolean not null default false
);
create table public.site_content (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('achievement', 'testimonial', 'article')),
  slug text not null,
  published boolean not null default false,
  sort_order integer not null default 0,
  shared jsonb not null default '{}',
  translations jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (kind, slug)
);
create table public.shop_settings (
  id boolean primary key default true check (id),
  details jsonb not null default '{}'
);
insert into public.shop_settings default values;
create table public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity unique,
  buyer_id uuid not null references auth.users(id),
  request_id uuid not null,
  state text not null default 'awaiting_payment'
    check (state in ('awaiting_payment', 'in_review', 'proof_requested', 'expired', 'paid', 'shipped')),
  recipient jsonb not null,
  shipping jsonb not null,
  payment jsonb not null,
  lines jsonb not null,
  subtotal integer not null check (subtotal > 0),
  total integer not null check (total >= subtotal),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default clock_timestamp() + interval '2 hours',
  review_reason text,
  current_proof_id uuid,
  tracking jsonb,
  unique (buyer_id, request_id)
);
create index shop_orders_buyer on public.shop_orders (buyer_id, number desc);
create index shop_orders_expiry on public.shop_orders (expires_at)
  where state in ('awaiting_payment', 'proof_requested');
create table public.order_proofs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shop_orders(id),
  object_path text unique not null,
  mime_type text not null,
  created_at timestamptz not null default clock_timestamp()
);
create index order_proofs_order on public.order_proofs (order_id, created_at);
alter table public.shop_orders add constraint shop_orders_current_proof_fkey
  foreign key (current_proof_id) references public.order_proofs(id);
create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.shop_orders(id),
  actor_id uuid references auth.users(id),
  proof_id uuid references public.order_proofs(id),
  action text not null,
  reason text,
  created_at timestamptz not null default now()
);
create index order_events_order on public.order_events (order_id, id);

alter table public.catalog_products enable row level security;
alter table public.catalog_variants enable row level security;
alter table public.site_content enable row level security;
alter table public.shop_settings enable row level security;
alter table public.shop_orders enable row level security;
alter table public.order_proofs enable row level security;
alter table public.order_events enable row level security;

revoke all on public.catalog_products, public.catalog_variants, public.site_content,
  public.shop_settings, public.shop_orders, public.order_proofs, public.order_events
  from anon, authenticated;
grant select on public.catalog_products, public.catalog_variants, public.site_content to anon, authenticated;
grant select on public.shop_orders, public.order_proofs, public.order_events to authenticated;
grant all on public.catalog_products, public.catalog_variants, public.site_content,
  public.shop_settings, public.shop_orders, public.order_proofs, public.order_events to service_role;
grant usage on sequence public.shop_orders_number_seq, public.order_events_id_seq to service_role;

create policy published_products on public.catalog_products for select to anon, authenticated using (published);
create policy published_content on public.site_content for select to anon, authenticated using (published);
create policy active_variants on public.catalog_variants for select to anon, authenticated
  using (active and exists (select 1 from public.catalog_products p where p.id = product_id and p.published));
create policy read_orders on public.shop_orders for select to authenticated
  using (buyer_id = (select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy read_proofs on public.order_proofs for select to authenticated
  using (exists (select 1 from public.shop_orders o where o.id = order_id));
create policy read_events on public.order_events for select to authenticated
  using (exists (select 1 from public.shop_orders o where o.id = order_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog-media', 'catalog-media', true, 4500000, array['image/jpeg','image/png','image/webp']),
       ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg','image/png','application/pdf']);

create function public.place_shop_order(
  p_buyer uuid, p_request uuid, p_items jsonb, p_recipient jsonb,
  p_shipping jsonb, p_method text, p_subtotal integer, p_weight integer, p_locale text
) returns public.shop_orders language plpgsql set search_path = '' as $$
declare
  result public.shop_orders;
  item record;
  lines jsonb := '[]';
  subtotal bigint := 0;
  grams integer := 0;
  settings jsonb;
  payment jsonb;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_buyer::text || p_request::text, 0));
  select * into result from public.shop_orders where buyer_id = p_buyer and request_id = p_request;
  if found then return result; end if;

  select details into settings from public.shop_settings where id for share;
  if not coalesce(settings->>'origin_id' = p_shipping->>'origin_id', false)
     or not coalesce((settings->'couriers') ? (p_shipping->>'courier'), false) then
    raise exception 'quote_changed';
  end if;
  if p_method = 'qris' and coalesce(settings->>'qris_image', '') <> ''
    and coalesce(settings->>'qris_merchant', '') <> '' then
    payment := jsonb_build_object('method', p_method, 'image', settings->>'qris_image', 'merchant', settings->>'qris_merchant');
  elsif p_method = 'transfer' and coalesce(settings->>'bank_number', '') <> ''
    and coalesce(settings->>'bank_name', '') <> '' and coalesce(settings->>'bank_holder', '') <> '' then
    payment := jsonb_build_object('method', p_method, 'number', settings->>'bank_number',
      'bank', settings->>'bank_name', 'holder', settings->>'bank_holder');
  else
    raise exception 'payment_unavailable';
  end if;

  for item in
    select v.*, p.translations->p_locale->>'name' as name, cart.quantity
    from jsonb_to_recordset(p_items) as cart(id uuid, quantity integer)
    join public.catalog_variants v on v.id = cart.id
    join public.catalog_products p on p.id = v.product_id
    where v.active and p.published
    order by v.id
    for update of v for share of p
  loop
    if item.quantity < 1 or item.quantity > item.stock - item.reserved then
      raise exception 'stock_unavailable';
    end if;
    subtotal := subtotal + item.quantity::bigint * item.price;
    grams := grams + item.quantity * item.weight_grams;
    lines := lines || jsonb_build_object('id', item.id, 'name', item.name, 'label',
      case when p_locale = 'en' then coalesce(nullif(item.label_en, ''), item.label) else item.label end,
      'sku', item.sku, 'quantity', item.quantity, 'price', item.price, 'weight_grams', item.weight_grams);
  end loop;
  if jsonb_array_length(lines) = 0 or jsonb_array_length(lines) <> jsonb_array_length(p_items) then
    raise exception 'stock_unavailable';
  end if;
  if subtotal <> p_subtotal or grams <> p_weight then raise exception 'quote_changed'; end if;

  update public.catalog_variants v set reserved = v.reserved + line.quantity
    from jsonb_to_recordset(lines) as line(id uuid, quantity integer) where v.id = line.id;
  insert into public.shop_orders (buyer_id, request_id, recipient, shipping, payment, lines, subtotal, total)
    values (p_buyer, p_request, p_recipient, p_shipping, payment, lines, subtotal, subtotal + (p_shipping->>'cost')::integer)
    returning * into result;
  return result;
end;
$$;

create function public.submit_order_proof(p_order uuid, p_buyer uuid, p_path text, p_mime text)
returns uuid language plpgsql set search_path = '' as $$
declare
  current_order public.shop_orders;
  saved uuid;
begin
  select * into current_order from public.shop_orders where id = p_order and buyer_id = p_buyer for update;
  if not found then raise exception 'not_found'; end if;
  select id into saved from public.order_proofs where order_id = p_order and object_path = p_path;
  if found then return saved; end if;
  if current_order.state not in ('awaiting_payment', 'proof_requested') or current_order.expires_at <= clock_timestamp() then
    raise exception 'proof_closed';
  end if;
  insert into public.order_proofs(order_id, object_path, mime_type)
    values(p_order, p_path, p_mime) returning id into saved;
  update public.shop_orders set state = 'in_review', review_reason = null, current_proof_id = saved where id = p_order;
  insert into public.order_events(order_id, actor_id, proof_id, action)
    values(p_order, p_buyer, saved, 'proof_submitted');
  return saved;
end;
$$;

create function public.manage_shop_order(
  p_order uuid, p_actor uuid, p_action text, p_proof uuid, p_reason text, p_tracking jsonb
) returns void language plpgsql set search_path = '' as $$
declare
  current_order public.shop_orders;
begin
  select * into current_order from public.shop_orders where id = p_order for update;
  if not found then raise exception 'not_found'; end if;
  if p_action in ('approve', 'request_proof') then
    if current_order.state <> 'in_review' or p_proof is null or current_order.current_proof_id is distinct from p_proof then
      raise exception 'state_changed';
    end if;
  end if;

  if p_action = 'approve' then
    perform v.id from public.catalog_variants v join jsonb_to_recordset(current_order.lines) as line(id uuid)
      on v.id = line.id order by v.id for update of v;
    update public.catalog_variants v set stock = v.stock - line.quantity, reserved = v.reserved - line.quantity
      from jsonb_to_recordset(current_order.lines) as line(id uuid, quantity integer) where v.id = line.id;
    update public.shop_orders set state = 'paid' where id = p_order;
  elsif p_action = 'request_proof' and nullif(btrim(p_reason), '') is not null then
    update public.shop_orders set state = 'proof_requested', review_reason = p_reason,
      expires_at = clock_timestamp() + interval '2 hours' where id = p_order;
  elsif p_action = 'ship' and current_order.state = 'paid' then
    update public.shop_orders set state = 'shipped', tracking = p_tracking where id = p_order;
  else
    raise exception 'state_changed';
  end if;
  insert into public.order_events(order_id, actor_id, proof_id, action, reason)
    values(p_order, p_actor, p_proof, p_action, p_reason);
end;
$$;

create function public.expire_shop_orders() returns integer language plpgsql set search_path = '' as $$
declare
  expired_ids uuid[];
begin
  select array_agg(o.id) into expired_ids from (
    select id from public.shop_orders where state in ('awaiting_payment', 'proof_requested')
      and expires_at <= now() order by expires_at, id limit 100 for update skip locked
  ) o;
  if expired_ids is null then return 0; end if;

  perform v.id from public.catalog_variants v where exists (
    select 1 from public.shop_orders o cross join lateral jsonb_to_recordset(o.lines) as line(id uuid)
    where o.id = any(expired_ids) and line.id = v.id
  ) order by v.id for update;
  update public.catalog_variants v set reserved = v.reserved - released.units
    from (
      select line.id, sum(line.quantity)::integer as units from public.shop_orders o
      cross join lateral jsonb_to_recordset(o.lines) as line(id uuid, quantity integer)
      where o.id = any(expired_ids) group by line.id
    ) released where v.id = released.id;
  update public.shop_orders set state = 'expired' where id = any(expired_ids);
  insert into public.order_events(order_id, action) select unnest(expired_ids), 'expire';
  return cardinality(expired_ids);
end;
$$;

revoke execute on function public.place_shop_order(uuid,uuid,jsonb,jsonb,jsonb,text,integer,integer,text),
  public.submit_order_proof(uuid,uuid,text,text), public.manage_shop_order(uuid,uuid,text,uuid,text,jsonb),
  public.expire_shop_orders() from public, anon, authenticated;
grant execute on function public.place_shop_order(uuid,uuid,jsonb,jsonb,jsonb,text,integer,integer,text),
  public.submit_order_proof(uuid,uuid,text,text), public.manage_shop_order(uuid,uuid,text,uuid,text,jsonb),
  public.expire_shop_orders() to service_role;

create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('tallownara-release-stock', '* * * * *', 'select public.expire_shop_orders()');
