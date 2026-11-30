-- DEMO-LAW · brand and certificate prefix (30 Nov 2026).
-- The default brand shown in the header, cards and certificates is DEMO-LAW,
-- and certificate numbers start with DL- instead of MMR- (same 8-character code after the dash).
-- Nothing else changes: students, sessions, progress and materials stay as they are.

alter table public.settings alter column brand set default 'DEMO-LAW';
-- (when this was applied, the brand saved in settings was also set to 'DEMO-LAW')

create or replace function public._certno(p_map uuid, p_sid text) returns text
language sql immutable set search_path = '' as $$
  select 'DL-' || upper(substr(md5(p_map::text || ':' || p_sid), 1, 8))
$$;
