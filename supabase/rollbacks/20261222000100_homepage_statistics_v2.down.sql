-- Rollback for 20261222000100_homepage_statistics_v2.sql: re-publishes the homepage figures as they stood on 2026-12-21
-- (20+ years, 1250 clients, 1 Lakh, 42 computed programmes) and archives the students claim (kept, recoverable).
-- Manual only; never run by the migration tooling. Each change also gets a revision, so /admin shows the history.
do $$
declare
  r record;
  v_id uuid;
  v_ver integer;
begin
  for r in select * from (values
    ('years', 0, $p${"mode": "manual", "value": "20", "suffix": "+", "label": "years of operation", "note": "Management-provided figure", "visible": true}$p$::jsonb),
    ('clients', 1, $p${"visible": true, "note": "Management-provided figure"}$p$::jsonb),
    ('alumni', 2, $p${"label": "organisations where learners have worked", "note": "Management-provided figure"}$p$::jsonb),
    ('programmes', 4, $p${"mode": "computed", "value": "", "suffix": "", "label": "training programmes"}$p$::jsonb)
  ) as t(slug, ord, patch) loop
    update public.content_entries e
       set published = e.published || r.patch || jsonb_build_object('sortOrder', r.ord), sort_order = r.ord,
           published_version = e.published_version + 1, published_at = now(), updated_at = now()
     where e.source_key = 'claim:' || r.slug and e.status = 'published'
    returning e.id, e.published_version into v_id, v_ver;
    if v_id is not null then
      update public.content_drafts d set data = d.data || r.patch || jsonb_build_object('sortOrder', r.ord), version = greatest(d.version, v_ver), updated_at = now() where d.entry_id = v_id;
      insert into public.content_revisions (entry_id, version, data, action, slug, note)
        select e.id, e.published_version, e.published, 'import', e.slug, 'Rollback of homepage statistics, December 2026' from public.content_entries e where e.id = v_id;
    end if;
    v_id := null;
  end loop;
  update public.content_entries set status = 'archived', updated_at = now() where source_key = 'claim:students' and status <> 'archived';
end $$;
