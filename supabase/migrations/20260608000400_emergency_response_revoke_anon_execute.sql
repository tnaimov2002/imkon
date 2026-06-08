-- Defense-in-depth: the emergency RPCs/helpers must never be callable by anon.
-- (They already raise on null auth.uid(), but this removes the surface entirely.)
revoke execute on function public.submit_emergency(text,text,boolean,double precision,double precision,text) from anon;
revoke execute on function public.acknowledge_emergency(uuid,text) from anon;
revoke execute on function public.cancel_emergency(uuid,text) from anon;
revoke execute on function public.process_emergency_escalations() from anon;
revoke execute on function public.owns_emergency_event(uuid) from anon;
revoke execute on function public.is_emergency_event_recipient(uuid) from anon;
