-- Emergency Response — server-side escalation scheduler (ADDITIVE, reversible).
-- Enables pg_cron and runs the pure-SQL escalation every minute so overdue
-- events escalate even if the user's tab is closed. The client also computes a
-- call-103 re-prompt as the reliable fallback (works without this).
--
-- Reverse: select cron.unschedule('emergency-escalations'); drop extension if exists pg_cron;
create extension if not exists pg_cron;

do $$
begin
  perform cron.unschedule('emergency-escalations')
  where exists (select 1 from cron.job where jobname = 'emergency-escalations');
exception when others then null;
end $$;

select cron.schedule('emergency-escalations', '* * * * *', $cron$select public.process_emergency_escalations();$cron$);
