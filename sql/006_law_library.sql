-- DEMO-LAW · 006
-- 1. one-time imports: materials and law texts whose SHA-256 was registered beforehand by the project owner
-- 2. the law library: official texts readable inside the app (signed-in students, guests and the teacher)
-- 3. the teacher sees which tasks of a mock a group missed
-- 4. a student's first, best and last score of every mock (kept by the server, not only by the phone)
-- 5. after a mock the student sees every accepted form of a written answer
-- 6. the answers of a mock come only with a real hand-in: the number of an exercise is refused

-- ---------------------------------------------------------------- tables
create table public.imports (
  sha text primary key check (sha ~ '^[0-9a-f]{64}$'),
  what text not null check (what in ('material', 'law')),
  created_at timestamptz not null default now(),
  used_at timestamptz
);
create table public.laws (
  id text primary key check (id ~ '^[a-z0-9-]{2,24}$'),
  title text not null,
  num text, act_date date, since date, edition date,        -- number, date, in force since, date of this edition
  checked date not null,                                    -- the day the text was compared with lex.uz
  pub text,                                                 -- official publication
  lex bigint not null,                                      -- number of the page on lex.uz
  note text,
  parts jsonb not null default '[]',                        -- chapters: [{n, t, a, b, k}] number, title, first and last article, how many
  arts int not null default 0,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
create table public.law_arts (
  law text not null references public.laws(id) on delete cascade,
  o int not null,                                           -- place in the law
  p int not null,                                           -- chapter
  n text not null, l text not null, t text not null default '', i bigint, x text not null,   -- number, label, heading, lex.uz element, text
  c date,                                                   -- changed on this day (after the exam programme's date) or going to change on it
  d bigint,                                                 -- its page on lex.uz when the law stands on two pages (Civil Code, part two)
  s text generated always as (public._norm(l || ' ' || t || ' ' || x)) stored,
  primary key (law, o)
);
create index law_arts_part_idx on public.law_arts(law, p, o);
create index law_arts_lex_idx on public.law_arts(i);
alter table public.imports enable row level security;
alter table public.laws enable row level security;
alter table public.law_arts enable row level security;
revoke all on public.imports, public.laws, public.law_arts from anon, authenticated;

-- ---------------------------------------------------------------- one-time import
create function public.import_put(p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_sha text := encode(sha256(convert_to(coalesce(p_body, ''), 'UTF8')), 'hex'); v_what text; j jsonb; m jsonb; w jsonb; v_from int; v_total int;
begin
  update public.imports set used_at = now() where sha = v_sha and used_at is null returning what into v_what;
  if not found then raise exception 'not_found'; end if;
  j := p_body::jsonb; m := j->'material'; w := j->'law';
  if v_what = 'material' and m is not null then
    insert into public.materials as x (id, title, area, role, note, banner, content, steps, xp, status, sort)
      values (m->>'id', m->>'title', (m->>'area')::int, coalesce(m->>'role', 'study'), coalesce(m->>'note', ''), coalesce(m->>'banner', 'emerald'), m->'content', m->'steps', (m->>'xp')::int, 'draft', (m->>'sort')::int)
    on conflict (id) do update set title = excluded.title, area = excluded.area, role = excluded.role, note = excluded.note, banner = excluded.banner, content = excluded.content,
      steps = excluded.steps, xp = excluded.xp, sort = excluded.sort,
      status = case when x.content = excluded.content then x.status else 'draft' end;     -- changed questions must be approved again
  elsif v_what = 'law' and w is not null then
    insert into public.laws (id, title, num, act_date, since, edition, checked, pub, lex, note, parts, sort)
      values (w->>'id', w->>'title', w->>'num', (w->>'date')::date, (w->>'since')::date, (w->>'edition')::date, (w->>'checked')::date, w->>'pub', (w->>'lex')::bigint, w->>'note', w->'parts', coalesce((w->>'sort')::int, 0))
    on conflict (id) do update set title = excluded.title, num = excluded.num, act_date = excluded.act_date, since = excluded.since, edition = excluded.edition, checked = excluded.checked,
      pub = excluded.pub, lex = excluded.lex, note = excluded.note, parts = excluded.parts, sort = excluded.sort, updated_at = now();
    v_from := (j->>'from')::int; v_total := (j->>'total')::int;                              -- a long law comes in pieces; the last piece knows the total
    insert into public.law_arts as y (law, o, p, n, l, t, i, x, c, d)
      select w->>'id', v_from + (e.k - 1)::int, (e.a->>'p')::int, e.a->>'n', e.a->>'l', coalesce(e.a->>'t', ''), (e.a->>'i')::bigint, e.a->>'x', (e.a->>'c')::date, (e.a->>'d')::bigint from jsonb_array_elements(j->'arts') with ordinality e(a, k)
    on conflict (law, o) do update set p = excluded.p, n = excluded.n, l = excluded.l, t = excluded.t, i = excluded.i, x = excluded.x, c = excluded.c, d = excluded.d;
    if v_total is not null then delete from public.law_arts where law = w->>'id' and o > v_total; end if;
    update public.laws set arts = (select count(*) from public.law_arts where law = w->>'id') where id = w->>'id';
  else raise exception 'bad_input';
  end if;
  return jsonb_build_object('ok', true, 'what', v_what, 'id', coalesce(m->>'id', w->>'id'));
end $$;

-- ---------------------------------------------------------------- law library
create function public._signed(p_token uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if exists (select 1 from public.sessions s where s.token = p_token and s.role = 'teacher' and s.expires_at > now()) then return; end if;
  perform public._student(p_token);
end $$;

create function public.s_laws(p_token uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._signed(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'title', w.title, 'num', w.num, 'date', w.act_date, 'edition', w.edition, 'arts', w.arts, 'lex', w.lex) order by w.sort, w.title) from public.laws w), '[]'::jsonb);
end $$;

create function public.s_law(p_token uuid, p_law text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare w public.laws;
begin
  perform public._signed(p_token);
  select * into w from public.laws where id = p_law; if not found then raise exception 'not_found'; end if;
  return jsonb_build_object('id', w.id, 'title', w.title, 'num', w.num, 'date', w.act_date, 'since', w.since, 'edition', w.edition, 'checked', w.checked, 'pub', w.pub, 'lex', w.lex, 'note', w.note, 'arts', w.arts, 'parts', w.parts);
end $$;

create function public.s_law_part(p_token uuid, p_law text, p_n int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._signed(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('n', a.n, 'l', a.l, 't', a.t, 'i', a.i, 'x', a.x, 'c', a.c, 'd', a.d) order by a.o) from public.law_arts a where a.law = p_law and a.p = p_n), '[]'::jsonb);
end $$;

-- by the number of an article ("97", "97-modda") or by words; at most 40 hits: the number first, then headings, then the texts.
-- x is the paragraph with the words, exactly as in the law
create function public.s_law_find(p_token uuid, p_law text, p_q text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare q text := left(public._norm(p_q), 80); v_no text := substring(q from '^([0-9]+)(?:-? ?modda)?$');
begin
  perform public._signed(p_token);
  if v_no is null and length(coalesce(q, '')) < 3 then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('law', h.law, 'p', h.p, 'n', h.n, 'l', h.l, 't', h.t, 'x', h.cut) order by h.rank, h.sort, h.o) from (
    select f.*, case when v_no is not null then left(f.x, 200) else coalesce((select left(u.par, 400) from unnest(string_to_array(f.x, E'\n')) u(par) where position(q in public._norm(u.par)) > 0 limit 1), left(f.x, 200)) end as cut from (
      select a.law, a.p, a.n, a.l, a.t, a.o, a.x, w.sort, case when a.n = v_no then 0 when v_no is not null then 1 when position(q in public._norm(a.t)) > 0 then 0 else 1 end as rank
        from public.law_arts a join public.laws w on w.id = a.law
       where (p_law is null or a.law = p_law) and case when v_no is not null then split_part(a.n, '-', 1) = v_no else position(q in a.s) > 0 end
       order by rank, w.sort, a.o limit 40) f) h), '[]'::jsonb);
end $$;

-- one article by its address on lex.uz (the link that stands under every answer)
create function public.s_law_art(p_token uuid, p_lx bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  perform public._signed(p_token);
  select jsonb_build_object('law', w.id, 'title', w.title, 'edition', w.edition, 'lex', coalesce(a.d, w.lex), 'p', a.p, 'n', a.n, 'l', a.l, 't', a.t, 'i', a.i, 'x', a.x, 'c', a.c) into v
    from public.law_arts a join public.laws w on w.id = a.law where a.i = p_lx limit 1;
  if v is null then raise exception 'not_found'; end if;
  return v;
end $$;

-- ---------------------------------------------------------------- results of a mock
create function public.t_mock_report(p_token uuid, p_material text, p_group text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public._auth(p_token, 'teacher');
  return (with tr as (select a.*, s.full_name, row_number() over (partition by a.student_id order by a.created_at) as k, count(*) over (partition by a.student_id) as tries, max(a.score) over (partition by a.student_id) as best
                        from public.attempts a join public.students s on s.id = a.student_id
                       where a.material = p_material and a.kind = 'mock' and s.kind = 'student' and s.active and (p_group is null or s.group_name = p_group)),
               f as (select * from tr where tr.k = 1),                                        -- the first attempt of everyone: later ones are helped by memory
               r as (select (e->>0)::int as n, btrim(coalesce(e->>1, '')) as given, (e->>2)::boolean as ok from f, jsonb_array_elements(f.answers) e),
               bad as (select distinct on (r.n) r.n, r.given, count(*) as c from r where not r.ok and r.given <> '' group by r.n, r.given order by r.n, count(*) desc, r.given)
          select jsonb_build_object('students', (select count(*) from f), 'avg', (select round(avg(f.score), 1) from f),
            'rows', coalesce((select jsonb_agg(jsonb_build_object('n', g.n, 'ok', g.ok, 'blank', g.blank, 'top', b.given, 'topn', b.c) order by g.n)
                                from (select r.n, count(*) filter (where r.ok) as ok, count(*) filter (where r.given = '') as blank from r group by r.n) g left join bad b on b.n = g.n), '[]'::jsonb),
            'list', coalesce((select jsonb_agg(jsonb_build_object('id', f.student_id, 'name', f.full_name, 'score', f.score, 'total', f.total, 'best', f.best, 'tries', f.tries, 'secs', f.secs, 'at', f.created_at) order by f.score desc, f.full_name) from f), '[]'::jsonb)));
end $$;

create function public.s_mock_best(p_token uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.students;
begin
  s := public._student(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('m', g.material, 'first', g.sc[1], 'fa', g.fa, 'best', g.best, 'last', g.sc[g.tries], 'la', g.la, 'total', g.total, 'tries', g.tries) order by g.la desc)
    from (select a.material, array_agg(a.score order by a.created_at) as sc, max(a.score) as best, min(a.created_at) as fa, max(a.created_at) as la, max(a.total) as total, count(*)::int as tries
            from public.attempts a where a.student_id = s.id and a.kind = 'mock' group by a.material) g), '[]'::jsonb);
end $$;

-- the mock scorer as in 005, plus: every accepted form of a written answer in the review
create or replace function public.s_mock_submit(p_token uuid, p_id uuid, p_material text, p_section text, p_answers jsonb, p_secs int, p_map uuid, p_step int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.students; mt public.materials; v_sec jsonb; q jsonb; i int := 0; v_given text; v_right text; v_ok boolean;
        v_score int := 0; v_total int := 0; v_rev jsonb := '[]'::jsonb; v_parts jsonb := '[]'::jsonb; pt jsonb; v_a jsonb := '[]'::jsonb;
        v_areas jsonb := '{}'::jsonb; v_ar text; prev public.attempts; v_ans jsonb := p_answers;
begin
  s := public._student(p_token);
  if p_id is null then raise exception 'bad_input'; end if;      -- without a number nothing could be stored, and the error text of the database would tell the answers
  select * into prev from public.attempts where id = p_id;
  if prev.id is not null and (prev.student_id <> s.id or prev.kind <> 'mock' or prev.material is distinct from p_material or prev.section is distinct from p_section) then raise exception 'bad_input'; end if;
  select * into mt from public.materials where id = p_material and role = 'study';
  if not found or not public._can_open(s.kind, s.group_name, p_material) then raise exception 'not_found'; end if;
  select x into v_sec from jsonb_array_elements(mt.content->'sections') x where x->>'id' = p_section and x->>'kind' = 'mock';
  if v_sec is null then raise exception 'not_found'; end if;
  if prev.id is not null then
    select coalesce(jsonb_agg(e->1 order by (e->>0)::int), '[]'::jsonb) into v_ans from jsonb_array_elements(prev.answers) e;
  end if;
  if jsonb_typeof(v_ans) is distinct from 'array' then raise exception 'bad_input'; end if;
  for q in select x.v from jsonb_array_elements(v_sec->'questions') with ordinality x(v, o) order by x.o loop
    i := i + 1; v_total := v_total + 1;
    v_given := left(coalesce(v_ans->>(i - 1), ''), 200);
    if q ? 'accept' then
      v_right := q->'accept'->>0;
      v_ok := exists (select 1 from jsonb_array_elements_text(q->'accept') acc where public._ans_ok(v_given, acc));
    else
      v_right := q->>'answer';
      v_ok := upper(btrim(v_given)) = upper(q->>'answer');
    end if;
    if v_ok then v_score := v_score + 1; end if;
    v_ar := coalesce(q->>'area', '0');
    v_areas := jsonb_set(v_areas, array[v_ar], jsonb_build_object(
      'score', coalesce((v_areas->v_ar->>'score')::int, 0) + case when v_ok then 1 else 0 end,
      'total', coalesce((v_areas->v_ar->>'total')::int, 0) + 1));
    v_a := v_a || jsonb_build_array(jsonb_build_array(i, v_given, v_ok, v_right));
    v_rev := v_rev || (jsonb_build_object('n', i, 'given', v_given, 'ok', v_ok, 'right', v_right, 'why', q->>'why', 'src', q->>'src', 'ref', q->>'ref')
                       || case when q ? 'accept' then jsonb_build_object('acc', q->'accept') else '{}'::jsonb end);
  end loop;
  for pt in select * from jsonb_array_elements(coalesce(v_sec->'parts', '[]'::jsonb)) loop
    v_parts := v_parts || jsonb_build_object('title', pt->>'title', 'total', (pt->>'to')::int - (pt->>'from')::int + 1,
      'score', (select count(*) from jsonb_array_elements(v_a) e where (e->>0)::int between (pt->>'from')::int and (pt->>'to')::int and (e->>2)::boolean));
  end loop;
  if prev.id is null then
    insert into public.attempts(id, student_id, material, section, map_id, step, kind, score, total, answers, secs)
      values (p_id, s.id, p_material, p_section, p_map, p_step, 'mock', v_score, v_total, v_a, least(p_secs, 86400));
  end if;
  return jsonb_build_object('score', v_score, 'total', v_total, 'parts', v_parts, 'areas', v_areas, 'review', v_rev,
                            'secs', coalesce(prev.secs, p_secs), 'at', coalesce(prev.created_at, now()));
end $$;

-- s_attempt as in 003, plus: a stored number counts as a repeat only for the same student and the same exercise
create or replace function public.s_attempt(p_token uuid, p_att jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.students; v_kind text := coalesce(p_att->>'kind', 'exercise');
begin
  s := public._student(p_token);
  if v_kind not in ('exercise', 'cards') or nullif(p_att->>'id', '') is null or length(coalesce(p_att->>'answers', '')) > 100000 then raise exception 'bad_input'; end if;
  if not public._can_open(s.kind, s.group_name, p_att->>'material') then raise exception 'not_found'; end if;
  if (p_att->>'total')::int is null or (p_att->>'total')::int <= 0 or (p_att->>'score')::int < 0 or (p_att->>'score')::int > (p_att->>'total')::int then
    raise exception 'bad_input';
  end if;
  insert into public.attempts(id, student_id, material, section, map_id, step, kind, score, total, answers, secs)
    values ((p_att->>'id')::uuid, s.id, left(p_att->>'material', 40), left(p_att->>'section', 40), nullif(p_att->>'map', '')::uuid,
            (p_att->>'step')::int, v_kind, (p_att->>'score')::int, (p_att->>'total')::int,
            case when jsonb_typeof(p_att->'answers') = 'array' then p_att->'answers' else '[]'::jsonb end,
            least((p_att->>'secs')::int, 86400))
  on conflict (id) do nothing;
  if not exists (select 1 from public.attempts a where a.id = (p_att->>'id')::uuid and a.student_id = s.id and a.kind = v_kind and a.material is not distinct from left(p_att->>'material', 40) and a.section is not distinct from left(p_att->>'section', 40)) then raise exception 'bad_input'; end if;
  return jsonb_build_object('ok', true);
end $$;

-- app_info as in 003, plus: the version of the database and the number of laws, so the site knows what it may show
create or replace function public.app_info() returns jsonb
language sql stable security definer set search_path = '' as $$
  with pub as (select mt.* from public.materials mt
                where mt.role = 'study' and exists (select 1 from public.maps m where not m.hidden and m.steps @> jsonb_build_array(jsonb_build_object('m', mt.id)))),
       sec as (select pub.id, x.v from pub, jsonb_array_elements(pub.content->'sections') x(v))
  select jsonb_build_object('v', 6, 'laws', (select count(*) from public.laws), 'brand', s.brand, 'teacher', s.teacher_name, 'ready', s.teacher_hash is not null, 'setup', s.setup_hash is not null,
    'phone', s.contact_phone, 'tg', s.contact_tg, 'addr', s.contact_addr, 'about', s.about, 'photo', s.photo is not null,
    'guests', coalesce(btrim(s.guest_code), '') <> '',
    'quiz', exists (select 1 from public.materials q where q.role = 'landing'),
    'counts', jsonb_build_object(
       'topics', (select count(*) from pub where pub.area > 0),
       'mocks', (select count(*) from sec where sec.v->>'kind' = 'mock'),
       'lessons', (select count(*) from sec where sec.v->>'kind' = 'lesson'),
       'questions', (select coalesce(sum(jsonb_array_length(sec.v->'questions')), 0) from sec where sec.v->>'kind' in ('exercise', 'mock')),
       'cards', (select coalesce(sum(jsonb_array_length(sec.v->'cards')), 0) from sec where sec.v->>'kind' = 'cards')),
    'materials', coalesce((select jsonb_agg(jsonb_build_object('title', pub.title, 'area', pub.area, 'note', pub.note, 'banner', pub.banner, 'status', pub.status,
                     'kinds', (select jsonb_object_agg(k.kind, k.n) from (select sec.v->>'kind' as kind, count(*) as n from sec where sec.id = pub.id group by 1) k))
                   order by pub.area, pub.sort) from pub), '[]'::jsonb))
    from public.settings s where s.id = 1
$$;

-- ---------------------------------------------------------------- who may call what
revoke execute on function public._signed(uuid) from public, anon, authenticated;
revoke execute on function public.import_put(text), public.s_laws(uuid), public.s_law(uuid, text), public.s_law_part(uuid, text, int), public.s_law_find(uuid, text, text), public.s_law_art(uuid, bigint),
  public.t_mock_report(uuid, text, text), public.s_mock_best(uuid) from public;
grant execute on function public.import_put(text), public.s_laws(uuid), public.s_law(uuid, text), public.s_law_part(uuid, text, int), public.s_law_find(uuid, text, text), public.s_law_art(uuid, bigint),
  public.t_mock_report(uuid, text, text), public.s_mock_best(uuid) to anon, authenticated;
