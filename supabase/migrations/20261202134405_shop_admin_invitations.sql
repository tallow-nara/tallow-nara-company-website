create table public.shop_admin_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(trim(email)) and length(email) between 3 and 254),
  invited_by uuid not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_by uuid,
  accepted_at timestamptz,
  closed_at timestamptz,
  check ((accepted_at is null) = (accepted_by is null)),
  check (accepted_at is null or closed_at is not null)
);
create unique index shop_admin_one_open_invitation on public.shop_admin_invitations (email) where closed_at is null;
create index shop_admin_invitation_history on public.shop_admin_invitations (created_at desc, id);
alter table public.shop_admin_invitations enable row level security;
revoke all on public.shop_admin_invitations from public, anon, authenticated, service_role;
grant select, update (closed_at) on public.shop_admin_invitations to service_role;

create schema if not exists tallownara_private;
revoke all on schema tallownara_private from public, anon, authenticated;
grant usage on schema tallownara_private to service_role;

create function tallownara_private.invite_shop_admin(p_actor uuid, p_email text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from auth.users where id = p_actor and raw_app_meta_data->>'role' = 'admin'
    and deleted_at is null and (banned_until is null or banned_until <= now())
    and (email_confirmed_at is not null or phone_confirmed_at is not null) for share;
  if not found then raise exception 'forbidden'; end if;
  if exists (select 1 from auth.users where lower(email) = p_email and deleted_at is null
    and raw_app_meta_data->>'role' = 'admin') then raise exception 'already_admin'; end if;

  update public.shop_admin_invitations set closed_at = expires_at
    where email = p_email and closed_at is null and expires_at <= now();
  insert into public.shop_admin_invitations (email, invited_by) values (p_email, p_actor)
    on conflict (email) where closed_at is null do nothing;
  if not found then raise exception 'invitation_pending'; end if;
end;
$$;

create function tallownara_private.accept_shop_admin_invitation(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  recipient auth.users%rowtype;
  invitation public.shop_admin_invitations%rowtype;
begin
  select * into recipient from auth.users where id = p_user and email_confirmed_at is not null
    and not is_anonymous and deleted_at is null and (banned_until is null or banned_until <= now()) for update;
  if not found then raise exception 'admin_invitation_unavailable'; end if;
  if recipient.raw_app_meta_data->>'role' = 'admin' then return; end if;

  select * into invitation from public.shop_admin_invitations
    where email = lower(recipient.email) and closed_at is null and expires_at > now() for update;
  if not found then raise exception 'admin_invitation_unavailable'; end if;
  perform 1 from auth.users where id = invitation.invited_by and raw_app_meta_data->>'role' = 'admin'
    and deleted_at is null and (banned_until is null or banned_until <= now()) for share;
  if not found then raise exception 'admin_invitation_unavailable'; end if;

  update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb,
    updated_at = now() where id = p_user;
  update public.shop_admin_invitations set accepted_by = p_user, accepted_at = now(), closed_at = now()
    where id = invitation.id;
end;
$$;

-- Only the server may pass an actor ID, derived from its validated Auth session.
create function public.invite_shop_admin(p_actor uuid, p_email text)
returns void language sql security invoker set search_path = ''
as $$ select tallownara_private.invite_shop_admin(p_actor, p_email) $$;
create function public.accept_shop_admin_invitation(p_user uuid)
returns void language sql security invoker set search_path = ''
as $$ select tallownara_private.accept_shop_admin_invitation(p_user) $$;

revoke all on function tallownara_private.invite_shop_admin(uuid,text), public.invite_shop_admin(uuid,text),
  tallownara_private.accept_shop_admin_invitation(uuid), public.accept_shop_admin_invitation(uuid)
  from public, anon, authenticated;
grant execute on function tallownara_private.invite_shop_admin(uuid,text), public.invite_shop_admin(uuid,text),
  tallownara_private.accept_shop_admin_invitation(uuid), public.accept_shop_admin_invitation(uuid)
  to service_role;
