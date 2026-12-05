\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email) values
  ('b0000000-0000-4000-8000-000000000001', 'checkout-one@example.test'),
  ('b0000000-0000-4000-8000-000000000002', 'checkout-two@example.test'),
  ('b0000000-0000-4000-8000-000000000003', 'checkout-admin@example.test');

update public.shop_settings set details = '{
  "origin_id": 10, "couriers": ["jne"], "bank_name": "Fixture Bank",
  "bank_number": "123", "bank_holder": "Fixture", "qris_image": "/images/test.png", "qris_merchant": "Fixture"
}' where id;
insert into public.catalog_variants (id, product_id, sku, label, price, stock, weight_grams, active)
values ('a0000000-0000-4000-8000-000000000001', 'calendula', 'TEST-SKU', 'Test', 10000, 1, 100, true);

set local role service_role;
do $$
declare
  buyer constant uuid := 'b0000000-0000-4000-8000-000000000001';
  other_buyer constant uuid := 'b0000000-0000-4000-8000-000000000002';
  admin constant uuid := 'b0000000-0000-4000-8000-000000000003';
  token constant uuid := 'c0000000-0000-4000-8000-000000000001';
  variant_id constant uuid := 'a0000000-0000-4000-8000-000000000001';
  items constant jsonb := '[{"id":"a0000000-0000-4000-8000-000000000001","quantity":1}]';
  destination constant jsonb := '{"origin_id":10,"courier":"jne","cost":5000}';
  placed public.shop_orders;
  repeated public.shop_orders;
  proof uuid;
  new_proof uuid;
  pickup jsonb := '{"courier":"pickup","cost":0,"pickup_address":"Toko A","destination":null}';
begin
  begin
    perform public.place_shop_order(buyer, token, items, '{}', destination, 'qris', 9000, 100, 'en');
    raise exception 'wrong subtotal was accepted';
  exception when raise_exception then
    if sqlerrm <> 'quote_changed' then raise; end if;
  end;
  placed := public.place_shop_order(buyer, token, items, '{}', destination, 'qris', 10000, 100, 'en');
  repeated := public.place_shop_order(buyer, token, items, '{}', destination, 'qris', 10000, 100, 'en');
  assert placed.id = repeated.id and placed.total = 15000 and placed.payment->>'method' = 'qris';
  assert (select reserved = 1 and stock = 1 from public.catalog_variants where id = variant_id);
  perform set_config('test.order_id', placed.id::text, true);
  begin
    perform public.place_shop_order(other_buyer, token, items, '{}', destination, 'transfer', 10000, 100, 'id');
    raise exception 'last stock was sold twice';
  exception when raise_exception then
    if sqlerrm <> 'stock_unavailable' then raise; end if;
  end;
  begin
    perform public.submit_order_proof(placed.id, other_buyer, 'wrong-owner', 'image/png');
    raise exception 'cross-account proof accepted';
  exception when raise_exception then
    if sqlerrm <> 'not_found' then raise; end if;
  end;

  update public.shop_orders set expires_at = clock_timestamp() + interval '1 second' where id = placed.id;
  proof := public.submit_order_proof(placed.id, buyer, 'first-proof', 'image/png');
  assert public.submit_order_proof(placed.id, buyer, 'first-proof', 'image/png') = proof;
  update public.shop_orders set expires_at = clock_timestamp() - interval '1 minute' where id = placed.id;
  assert public.expire_shop_orders() = 0;
  assert (select state = 'in_review' from public.shop_orders where id = placed.id);

  perform public.manage_shop_order(placed.id, admin, 'request_proof', proof, 'Nominal berbeda', null);
  assert (select state = 'proof_requested' and review_reason = 'Nominal berbeda'
    and expires_at > now() + interval '119 minutes' from public.shop_orders where id = placed.id);
  new_proof := public.submit_order_proof(placed.id, buyer, 'replacement-proof', 'application/pdf');
  update public.order_proofs set created_at = now() where order_id = placed.id;
  assert (select current_proof_id = new_proof from public.shop_orders where id = placed.id);
  begin
    perform public.manage_shop_order(placed.id, admin, 'approve', proof, null, null);
    raise exception 'old proof could be approved';
  exception when raise_exception then
    if sqlerrm <> 'state_changed' then raise; end if;
  end;
  perform public.manage_shop_order(placed.id, admin, 'approve', new_proof, null, null);
  begin
    perform public.manage_shop_order(placed.id, admin, 'approve', new_proof, null, null);
    raise exception 'double approval succeeded';
  exception when raise_exception then
    if sqlerrm <> 'state_changed' then raise; end if;
  end;
  assert (select reserved = 0 and stock = 0 from public.catalog_variants where id = variant_id);
  assert (select count(*) = 1 from public.order_events where order_id = placed.id and action = 'approve' and actor_id = admin);
  perform public.manage_shop_order(placed.id, admin, 'ship', null, null, '{"courier":"JNE","number":"12345"}');
  assert (select state = 'shipped' and tracking->>'number' = '12345' from public.shop_orders where id = placed.id);

  update public.catalog_variants set stock = 1 where id = variant_id;
  repeated := public.place_shop_order(other_buyer, token, items, '{}', destination, 'transfer', 10000, 100, 'id');
  assert repeated.payment->>'number' = '123' and repeated.payment->>'method' = 'transfer';
  update public.shop_orders set expires_at = clock_timestamp() - interval '1 minute' where id = repeated.id;
  begin
    perform public.submit_order_proof(repeated.id, other_buyer, 'late-proof', 'image/png');
    raise exception 'expired proof was accepted';
  exception when raise_exception then
    if sqlerrm <> 'proof_closed' then raise; end if;
  end;
  assert public.expire_shop_orders() = 1;
  assert (select reserved = 0 and stock = 1 from public.catalog_variants where id = variant_id);

  update public.shop_settings set details = (details - 'origin_id') || '{"pickup_address":"Toko B"}';
  begin
    perform public.place_shop_order(buyer, gen_random_uuid(), items, '{}', pickup, 'transfer', 10000, 100, 'id');
    raise exception 'changed pickup address was accepted';
  exception when raise_exception then
    if sqlerrm <> 'quote_changed' then raise; end if;
  end;
  pickup := pickup || '{"pickup_address":"Toko B"}';
  placed := public.place_shop_order(buyer, gen_random_uuid(), items, '{}', pickup, 'transfer', 10000, 100, 'id');
  update public.shop_settings set details = details - 'pickup_address';
  assert placed.total = placed.subtotal and placed.shipping->>'pickup_address' = 'Toko B';
  proof := public.submit_order_proof(placed.id, buyer, 'pickup-proof', 'image/png');
  perform public.manage_shop_order(placed.id, admin, 'approve', proof, null, null);
  begin
    perform public.manage_shop_order(placed.id, admin, 'ship', null, null, null);
    raise exception 'pickup was marked shipped';
  exception when raise_exception then
    if sqlerrm <> 'state_changed' then raise; end if;
  end;
  perform public.manage_shop_order(placed.id, admin, 'collect', null, null, null);
  assert (select state = 'picked_up' and tracking is null from public.shop_orders where id = placed.id);
end;
$$;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000002"}', true);
do $$
begin
  assert not exists (select 1 from public.shop_orders where id = current_setting('test.order_id')::uuid);
  assert not exists (select 1 from public.order_proofs where order_id = current_setting('test.order_id')::uuid);
  assert not exists (select 1 from public.order_events where order_id = current_setting('test.order_id')::uuid);
  assert not has_function_privilege('public.submit_order_proof(uuid,uuid,text,text)', 'execute');
end;
$$;
select set_config('request.jwt.claims', '{"sub":"b0000000-0000-4000-8000-000000000001"}', true);
do $$
begin
  assert exists (select 1 from public.shop_orders where id = current_setting('test.order_id')::uuid);
  assert (select count(*) = 2 from public.order_proofs where order_id = current_setting('test.order_id')::uuid);
end;
$$;
rollback;
