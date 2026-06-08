-- Emergency Response — RPCs + SQL escalation (ADDITIVE). SECURITY DEFINER,
-- pinned search_path. Reuses the verified submit_social_request insert shape so
-- the existing operator queue (social_support.assistance_requests) still gets a row.
--
-- Reverse: drop function submit_emergency, acknowledge_emergency, cancel_emergency,
--          process_emergency_escalations;

-- 1. submit_emergency: create the event, mirror the social request, fan out ----
create or replace function public.submit_emergency(
  p_event_type text default 'other',
  p_severity text default 'high',
  p_consented_location boolean default false,
  p_location_lat double precision default null,
  p_location_lng double precision default null,
  p_description text default 'Emergency help requested via IMKON beacon.'
) returns jsonb
language plpgsql security definer set search_path = public, social_support, identity, pg_temp as $fn$
declare
  v_auth uuid := (select auth.uid());
  v_identity uuid;
  v_request_id uuid;
  v_event_id uuid;
  v_timeout int;
  v_window int;
  v_name text;
  v_loc text;
  v_queued int := 0;
  c record;
  ch text;
begin
  if v_auth is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;

  select notify_timeout_seconds, total_window_seconds into v_timeout, v_window
  from public.emergency_region_config where region = '_default';
  v_timeout := coalesce(v_timeout, 120);
  v_window := coalesce(v_window, 900);

  select full_name into v_name from public.user_profiles where id = v_auth;
  v_name := coalesce(nullif(trim(v_name), ''), 'IMKON foydalanuvchisi');

  v_loc := case when p_consented_location and p_location_lat is not null and p_location_lng is not null
                then 'geo:' || p_location_lat::text || ',' || p_location_lng::text
                else null end;

  -- Mirror submit_social_request so operators still see an assistance request.
  select id into v_identity from identity.users where auth_user_id = v_auth;
  if v_identity is not null then
    insert into social_support.assistance_requests (
      requester_id, request_type, description, urgency_level, location_type, location_address,
      is_flexible_timing, duration_estimate_minutes, is_recurring, helper_should_know,
      is_anonymous, require_background_check, require_verified, status
    ) values (
      v_identity, 'emergency', p_description, 'urgent', 'other', v_loc,
      false, 60, false, null, false, false, true, 'open'
    ) returning id into v_request_id;
  end if;

  insert into public.emergency_events (
    user_id, assistance_request_id, event_type, severity, status,
    consented_location, location_lat, location_lng,
    notify_deadline_at, expire_at
  ) values (
    v_auth, v_request_id, p_event_type, p_severity, 'submitted',
    p_consented_location,
    case when p_consented_location then p_location_lat else null end,
    case when p_consented_location then p_location_lng else null end,
    now() + make_interval(secs => v_timeout),
    now() + make_interval(secs => v_window)
  ) returning id into v_event_id;

  -- Fan out to every active, notify-on-crisis contact (all at once = fastest help).
  for c in
    select * from public.emergency_contacts
    where user_id = v_auth and coalesce(is_active, true) and coalesce(notify_on_crisis, true)
    order by coalesce(is_primary, false) desc, priority asc, created_at asc
  loop
    foreach ch in array coalesce(c.notify_channels, array['sms','in_app']::text[]) loop
      if ch = 'sms' and coalesce(nullif(trim(c.phone), ''), null) is not null then
        insert into public.emergency_notifications (event_id, contact_id, recipient_user_id, recipient_name, recipient_phone, channel, status)
        values (v_event_id, c.id, c.contact_user_id, c.name, c.phone, 'sms', 'queued');
        v_queued := v_queued + 1;
      elsif ch = 'in_app' and c.contact_user_id is not null then
        insert into public.emergency_notifications (event_id, contact_id, recipient_user_id, recipient_name, channel, status)
        values (v_event_id, c.id, c.contact_user_id, c.name, 'in_app', 'queued');
        -- Real in-app alert via the existing notifications + Realtime bell.
        insert into public.notifications (user_id, title, body, type, is_read, action_url)
        values (
          c.contact_user_id,
          'Favqulodda yordam soʻrovi',
          v_name || ' favqulodda yordam soʻradi va sizni aloqa shaxsi sifatida koʻrsatdi.',
          'warning', false, '/dashboard/emergency/respond/' || v_event_id::text
        );
        v_queued := v_queued + 1;
      end if;
    end loop;
  end loop;

  if v_queued > 0 then
    update public.emergency_events set status = 'notifying', updated_at = now() where id = v_event_id;
  end if;

  return jsonb_build_object('event_id', v_event_id, 'assistance_request_id', v_request_id, 'queued_count', v_queued);
end;
$fn$;

-- 2. acknowledge_emergency: recipient marks seen/responding/resolved -----------
create or replace function public.acknowledge_emergency(p_event_id uuid, p_action text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $fn$
declare
  v_auth uuid := (select auth.uid());
  v_owner uuid;
  v_name text;
  v_is_recipient boolean;
begin
  if v_auth is null then raise exception 'authentication required' using errcode='28000'; end if;
  if p_action not in ('seen','responding','resolved') then raise exception 'invalid action'; end if;

  select user_id into v_owner from public.emergency_events where id = p_event_id;
  if v_owner is null then raise exception 'event not found'; end if;

  v_is_recipient := exists(select 1 from public.emergency_notifications
                           where event_id = p_event_id and recipient_user_id = v_auth);
  if not v_is_recipient and v_owner <> v_auth then
    raise exception 'not authorized for this event' using errcode='42501';
  end if;

  select full_name into v_name from public.user_profiles where id = v_auth;
  v_name := coalesce(nullif(trim(v_name), ''), 'Aloqa shaxsi');

  insert into public.emergency_acknowledgments (event_id, responder_user_id, responder_label, action)
  values (p_event_id, v_auth, v_name, p_action);

  update public.emergency_events
  set status = case
        when p_action = 'resolved' then 'resolved'
        when p_action = 'responding' then 'responding'   -- explicit accept: "X is responding" is now TRUE
        when status in ('submitted','notifying','delivered') then 'acknowledged'
        else status end,
      resolved_at = case when p_action = 'resolved' then now() else resolved_at end,
      resolved_by = case when p_action = 'resolved' then v_name else resolved_by end,
      updated_at = now()
  where id = p_event_id;

  -- Truthfully inform the event owner.
  insert into public.notifications (user_id, title, body, type, is_read, action_url)
  values (
    v_owner, 'Favqulodda javob',
    case p_action
      when 'responding' then v_name || ' soʻrovingizga javob bermoqda.'
      when 'resolved' then v_name || ' soʻrovingizni hal qilindi deb belgiladi.'
      else v_name || ' soʻrovingizni koʻrdi.' end,
    'info', false, '/dashboard/crisis'
  );

  return jsonb_build_object('event_id', p_event_id, 'action', p_action, 'ok', true);
end;
$fn$;

-- 3. owner self-cancel ("I'm safe") / resolve ---------------------------------
create or replace function public.cancel_emergency(p_event_id uuid, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $fn$
declare v_auth uuid := (select auth.uid());
begin
  if v_auth is null then raise exception 'authentication required' using errcode='28000'; end if;
  update public.emergency_events
  set status = 'cancelled', resolution = coalesce(p_note, resolution), resolved_at = now(), resolved_by = 'self', updated_at = now()
  where id = p_event_id and user_id = v_auth and status not in ('resolved','cancelled');
  if not found then raise exception 'event not found or not owned' using errcode='42501'; end if;
  return jsonb_build_object('event_id', p_event_id, 'status', 'cancelled');
end;
$fn$;

-- 4. SQL escalation (pure SQL, no outbound dependency) ------------------------
create or replace function public.process_emergency_escalations()
returns integer language plpgsql security definer set search_path = public, pg_temp as $fn$
declare v_count int;
begin
  with overdue as (
    select e.id, e.expire_at, e.notify_deadline_at
    from public.emergency_events e
    where e.status in ('submitted','notifying','delivered')
      and e.notify_deadline_at is not null and e.notify_deadline_at < now()
      and not exists (select 1 from public.emergency_acknowledgments a
                      where a.event_id = e.id and a.action in ('responding','resolved'))
  )
  update public.emergency_events e
  set escalation_level = e.escalation_level + 1,
      last_escalated_at = now(),
      prompt_call_103 = true,
      status = case when o.expire_at < now() then 'expired_unanswered' else e.status end,
      notify_deadline_at = case when o.expire_at < now() then e.notify_deadline_at
                                else now() + make_interval(secs => 120) end,
      updated_at = now()
  from overdue o where e.id = o.id;
  get diagnostics v_count = row_count;
  return v_count;
end;
$fn$;

-- 5. Grants -------------------------------------------------------------------
revoke all on function public.submit_emergency(text,text,boolean,double precision,double precision,text) from public;
revoke all on function public.acknowledge_emergency(uuid,text) from public;
revoke all on function public.cancel_emergency(uuid,text) from public;
revoke all on function public.process_emergency_escalations() from public;
grant execute on function public.submit_emergency(text,text,boolean,double precision,double precision,text) to authenticated;
grant execute on function public.acknowledge_emergency(uuid,text) to authenticated;
grant execute on function public.cancel_emergency(uuid,text) to authenticated;
-- process_emergency_escalations is for pg_cron/service-role only (not granted to authenticated).
