-- =====================================================================
-- Glitchlab 2.0 · Klassenstadt und Freundschaftsbesuche
-- Einmal im Supabase-Dashboard ausführen: SQL Editor → New query → Inhalt einfügen → Run.
-- (Der gleiche Inhalt steht auch am Ende von schema.sql.)
-- =====================================================================

-- Alle Kinder der eigenen Klasse mit Outfit, Zimmer, Sternen und Herzen (keine PINs, kein Fortschritt im Detail).
create or replace function public.kid_town(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students;
begin
  s := public._kid_from_token(p_token);
  return json_build_object(
    'class_name', (select name from public.classes where id = s.class_id),
    'kids', coalesce((select json_agg(json_build_object(
        'id', st.id, 'first_name', st.first_name, 'color', st.color,
        'outfit', coalesce(e.data->'outfit', '{}'::jsonb),
        'room', coalesce(e.data->'room', '{}'::jsonb), 'bg', e.data->>'bg', 'room3d', e.data->'room3d',
        'house', e.data->'house',
        'hearts', coalesce(e.data->'hearts', '[]'::jsonb),
        'stars', coalesce((e.data->>'stars')::int,
                          (select coalesce(sum(p.stars), 0) from public.progress p where p.student_id = st.id))
      ) order by st.first_name)
      from public.students st left join public.extras e on e.student_id = st.id
      where st.class_id = s.class_id and not st.is_teacher), '[]'::json));
end $$;

-- Ein Herz im Zimmer eines anderen Kindes der eigenen Klasse lassen (pro Kind höchstens eines).
create or replace function public.kid_town_heart(p_token uuid, p_to uuid)
returns json language plpgsql security definer set search_path = public as $$
declare s public.students; t public.students; h jsonb;
begin
  s := public._kid_from_token(p_token);
  select * into t from public.students where id = p_to and class_id = s.class_id;
  if t.id is null or t.id = s.id then raise exception 'NICHT_ERLAUBT'; end if;
  insert into public.extras (student_id, data) values (t.id, '{}'::jsonb) on conflict (student_id) do nothing;
  update public.extras
     set data = jsonb_set(data, '{hearts}', (coalesce(data->'hearts', '[]'::jsonb) - s.id::text) || jsonb_build_array(s.id::text)), updated_at = now()
   where student_id = t.id
   returning data->'hearts' into h;
  return json_build_object('hearts', h);
end $$;

grant execute on function public.kid_town(uuid)             to anon, authenticated;
grant execute on function public.kid_town_heart(uuid, uuid) to anon, authenticated;
