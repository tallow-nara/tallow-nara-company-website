create table public.shop_customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 100),
  shipping jsonb check (jsonb_typeof(shipping) = 'object' and octet_length(shipping::text) <= 8192)
);

alter table public.shop_customer_profiles enable row level security;
revoke all on public.shop_customer_profiles from public, anon, authenticated;
grant select, insert, update on public.shop_customer_profiles to authenticated;

create policy "Customers can read their own profile"
  on public.shop_customer_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Customers can create their own profile"
  on public.shop_customer_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Customers can update their own profile"
  on public.shop_customer_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
