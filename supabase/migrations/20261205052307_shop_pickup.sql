update public.shop_settings set details = jsonb_set(details, '{couriers}', '["jnt","lion","wahana"]');

alter table public.shop_orders drop constraint shop_orders_state_check,
  add constraint shop_orders_state_check check (state in
    ('awaiting_payment', 'in_review', 'proof_requested', 'expired', 'paid', 'shipped', 'picked_up'));

create or replace function public.place_shop_order(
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
  if p_shipping->>'courier' = 'pickup' then
    if nullif(btrim(settings->>'pickup_address'), '') is null
      or p_shipping->>'pickup_address' is distinct from settings->>'pickup_address'
      or (p_shipping->'cost') is distinct from '0'::jsonb
      or (p_shipping->'destination') is distinct from 'null'::jsonb then
      raise exception 'quote_changed';
    end if;
  elsif not coalesce(settings->>'origin_id' = p_shipping->>'origin_id', false)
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

create or replace function public.manage_shop_order(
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
  elsif p_action = 'collect' and current_order.state = 'paid' and current_order.shipping->>'courier' = 'pickup' then
    update public.shop_orders set state = 'picked_up' where id = p_order;
  elsif p_action = 'ship' and current_order.state = 'paid' and current_order.shipping->>'courier' <> 'pickup' then
    update public.shop_orders set state = 'shipped', tracking = p_tracking where id = p_order;
  else
    raise exception 'state_changed';
  end if;
  insert into public.order_events(order_id, actor_id, proof_id, action, reason)
    values(p_order, p_actor, p_proof, p_action, p_reason);
end;
$$;
