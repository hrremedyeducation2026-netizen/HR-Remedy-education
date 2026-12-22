-- Homepage statistics, December 2026 (approved by management):
--   20 / Years of Operation / "In our 20th year of operations."  (counted from the 2007 founding year; rolls over each January)
--   2.5 Lakh / Students Trained                                  (new claim "students", management figure)
--   1 Lakh / Organisations Where Learners Have Worked             (unchanged figure, new wording, no public note)
--   100+ / Training Programmes                                   (headline figure; the catalogue count is not changed)
--   "Organisations Listed as Clients" (1250) leaves the homepage: hidden, not deleted. Hours stays hidden and pending.
-- Public notes no longer carry review wording ("Management-provided figure"); evidence stays in the internal field.
-- Additive and repeatable: a claim that already contains its patch is skipped. Nothing is deleted.
-- Rollback: supabase/rollbacks/20261222000100_homepage_statistics_v2.down.sql (re-publishes the previous wording).

do $$
declare
  r record;
  v_id uuid;
  v_ver integer;
begin
  for r in select * from (values
    ('years', 0, $p${"mode": "computed", "value": "", "suffix": "", "label": "Years of Operation", "note": "", "visible": true}$p$::jsonb),
    ('alumni', 2, $p${"label": "Organisations Where Learners Have Worked", "note": "", "visible": true}$p$::jsonb),
    ('hours', 3, $p${"visible": false}$p$::jsonb),
    ('programmes', 4, $p${"mode": "manual", "value": "100", "suffix": "+", "label": "Training Programmes", "note": "", "verification": "management", "evidence": "Headline figure supplied by HR Remedy India management (December 2026). The catalogue count of published programmes is separate and unchanged.", "visible": true}$p$::jsonb),
    ('clients', 5, $p${"visible": false, "note": ""}$p$::jsonb),
    ('awards', 6, $p${"visible": false}$p$::jsonb)
  ) as t(slug, ord, patch) loop
    update public.content_entries e
       set published = e.published || r.patch || jsonb_build_object('sortOrder', r.ord), sort_order = r.ord,
           published_version = e.published_version + 1, published_at = now(), updated_at = now()
     where e.source_key = 'claim:' || r.slug and e.status = 'published'
       and not (e.published @> (r.patch || jsonb_build_object('sortOrder', r.ord)))
    returning e.id, e.published_version into v_id, v_ver;
    if v_id is not null then
      update public.content_drafts d set data = d.data || r.patch || jsonb_build_object('sortOrder', r.ord), version = greatest(d.version, v_ver), updated_at = now() where d.entry_id = v_id;
      insert into public.content_revisions (entry_id, version, data, action, slug, note)
        select e.id, e.published_version, e.published, 'import', e.slug, 'Homepage statistics, December 2026' from public.content_entries e where e.id = v_id;
    end if;
    v_id := null;
  end loop;
end $$;

-- New claim: students trained. cms_import_batch keys on source_key, so a second run leaves it as it is.
select public.cms_import_batch($json$[{"kind": "metric", "slug": "students", "source_key": "claim:students", "status": "published", "sort_order": 1, "data": {"slug": "students", "sortOrder": 1, "featured": false, "name": "Students trained", "label": "Students Trained", "mode": "manual", "value": "2.5", "prefix": "", "suffix": " Lakh", "note": "", "description": "Total learners trained since 2007.", "evidence": "Figure supplied by HR Remedy India management (December 2026); no supporting documentation reviewed yet.", "sourceUrl": "", "verification": "management", "verifiedAt": "", "reviewer": "", "visible": true, "animate": true}}]$json$::jsonb);
