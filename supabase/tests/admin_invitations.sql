\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email, email_confirmed_at, raw_app_meta_data) values
  ('b0000000-0000-4000-8000-000000000011', 'admin@example.test', now(), '{"role":"admin"}'),
  ('b0000000-0000-4000-8000-000000000012', 'Member@example.test', null, '{"provider":"email"}'),
  ('b0000000-0000-4000-8000-000000000013', 'other@example.test', now(), '{}');

do $$
begin
  assert not has_function_privilege('authenticated', 'public.invite_shop_admin(uuid,text)', 'execute');
  assert not has_function_privilege('anon', 'public.accept_shop_admin_invitation(uuid)', 'execute');
  assert not has_function_privilege('authenticated', 'public.accept_shop_admin_invitation(uuid)', 'execute');
  assert not has_schema_privilege('authenticated', 'tallownara_private', 'usage');
  assert not has_table_privilege('authenticated', 'public.shop_admin_invitations', 'select');
end;
$$;

set local role service_role;
do $$
declare
  actor constant uuid := 'b0000000-0000-4000-8000-000000000011';
  member constant uuid := 'b0000000-0000-4000-8000-000000000012';
  other_user constant uuid := 'b0000000-0000-4000-8000-000000000013';
begin
  begin
    perform public.invite_shop_admin(other_user, 'member@example.test');
    raise exception 'non-admin invite succeeded';
  exception when raise_exception then if sqlerrm <> 'forbidden' then raise; end if; end;
  begin
    perform public.invite_shop_admin(actor, 'admin@example.test');
    raise exception 'existing admin invited';
  exception when raise_exception then if sqlerrm <> 'already_admin' then raise; end if; end;
  perform public.invite_shop_admin(actor, 'member@example.test');
  begin
    perform public.invite_shop_admin(actor, 'member@example.test');
    raise exception 'duplicate invite succeeded';
  exception when raise_exception then if sqlerrm <> 'invitation_pending' then raise; end if; end;
  begin
    perform public.accept_shop_admin_invitation(other_user);
    raise exception 'different email accepted';
  exception when raise_exception then if sqlerrm <> 'admin_invitation_unavailable' then raise; end if; end;
  begin
    perform public.accept_shop_admin_invitation(member);
    raise exception 'unverified email accepted';
  exception when raise_exception then if sqlerrm <> 'admin_invitation_unavailable' then raise; end if; end;
end;
$$;
reset role;
update auth.users set email_confirmed_at = now() where email = 'Member@example.test';
update public.shop_admin_invitations set expires_at = now() where email = 'member@example.test';
do $$
declare
  actor constant uuid := 'b0000000-0000-4000-8000-000000000011';
  member constant uuid := 'b0000000-0000-4000-8000-000000000012';
begin
  begin
    perform public.accept_shop_admin_invitation(member);
    raise exception 'expired invite accepted';
  exception when raise_exception then if sqlerrm <> 'admin_invitation_unavailable' then raise; end if; end;
  perform public.invite_shop_admin(actor, 'member@example.test');
  update public.shop_admin_invitations set closed_at = now() where closed_at is null and email = 'member@example.test';
  begin
    perform public.accept_shop_admin_invitation(member);
    raise exception 'cancelled invite accepted';
  exception when raise_exception then if sqlerrm <> 'admin_invitation_unavailable' then raise; end if; end;
  perform public.invite_shop_admin(actor, 'member@example.test');
  update auth.users set raw_app_meta_data = '{}' where id = actor;
  begin
    perform public.accept_shop_admin_invitation(member);
    raise exception 'demoted issuer accepted';
  exception when raise_exception then if sqlerrm <> 'admin_invitation_unavailable' then raise; end if; end;
  update auth.users set raw_app_meta_data = '{"role":"admin"}' where id = actor;
  perform public.accept_shop_admin_invitation(member);
  perform public.accept_shop_admin_invitation(member);
  assert (select raw_app_meta_data = '{"provider":"email","role":"admin"}'::jsonb from auth.users where id = member);
  assert (select count(*) = 1 from public.shop_admin_invitations where invited_by = actor and accepted_by = member and accepted_at is not null);
end;
$$;

rollback;
