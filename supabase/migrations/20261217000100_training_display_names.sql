-- Training display names: "<Area> Practical Training" convention (2026-12-17).
-- Forward-only and idempotent. A value is rewritten only while it still equals the previous repository
-- default, so custom editorial names are never overwritten. Slugs, ids and historical enquiry labels
-- (leads.programme_label) are untouched. Each published change becomes a new revision, so the CMS
-- history can restore the previous name. Rollback: docs/cms-admin/TRAINING-NAMES.md.
create temporary table _names (kind public.content_kind, field text, old_value text, new_value text) on commit drop;
insert into _names values
  ('category', 'name', 'Practical HR Training', 'HR Practical Training'),
  ('category', 'name', 'Practical Digital Marketing Training', 'Digital Marketing Practical Training'),
  ('category', 'name', 'Practical Clinical Research Training', 'Clinical Research Practical Training'),
  ('category', 'name', 'Practical Pharmaceutical Training', 'Pharmaceutical Practical Training'),
  ('category', 'name', 'Practical Data Science Training', 'Data Science & AI Practical Training'),
  ('category', 'name', 'Entrepreneurship Development Training', 'Entrepreneurship Practical Training'),
  ('programme', 'title', 'Digital HR Training', 'Digital HR Practical Training'),
  ('programme', 'title', 'Search Engine Optimisation (SEO) Training', 'SEO Practical Training'),
  ('programme', 'title', 'Social Media Marketing Training', 'Social Media Marketing Practical Training'),
  ('programme', 'title', 'Google Ads (SEM) Training', 'Google Ads (SEM) Practical Training'),
  ('programme', 'title', 'Affiliate Marketing Training', 'Affiliate Marketing Practical Training'),
  ('programme', 'title', 'Advanced Meta Ads Training', 'Meta Ads Practical Training'),
  ('programme', 'title', 'Clinical Trials Training', 'Clinical Trials Practical Training'),
  ('programme', 'title', 'Clinical Data Management Training', 'Clinical Data Management Practical Training'),
  ('programme', 'title', 'Pharmacovigilance Training', 'Pharmacovigilance Practical Training'),
  ('programme', 'title', 'Medical Coding Training', 'Medical Coding Practical Training'),
  ('programme', 'title', 'Regulatory Affairs Training', 'Regulatory Affairs Practical Training'),
  ('programme', 'title', 'Medical Writing Training', 'Medical Writing Practical Training'),
  ('programme', 'title', 'Python Training', 'Python Practical Training'),
  ('programme', 'title', 'Machine Learning Training', 'Machine Learning Practical Training'),
  ('programme', 'title', 'Artificial Intelligence Training', 'Artificial Intelligence Practical Training'),
  ('programme', 'title', 'Deep Learning Training', 'Deep Learning Practical Training'),
  ('programme', 'title', 'Generative AI Training', 'Generative AI Practical Training'),
  ('programme', 'title', 'Business Start-up Training', 'Business Start-up Practical Training'),
  ('programme', 'title', 'Data Analytics and Visualisation', 'Data Analytics and Visualisation Practical Training'),
  ('programme', 'title', 'Practical Finance Training', 'Finance Practical Training'),
  ('programme', 'title', 'Practical Supply Chain Management Training', 'Supply Chain Management Practical Training'),
  ('programme', 'title', 'Practical Marketing Training', 'Marketing Practical Training'),
  ('programme', 'title', 'Practical Operations Management Training', 'Operations Management Practical Training'),
  ('programme', 'title', 'Practical Healthcare Management Training', 'Healthcare Management Practical Training'),
  ('programme', 'title', 'Practical International Business Training', 'International Business Practical Training'),
  ('programme', 'title', 'Practical Information Technology Training', 'Information Technology Practical Training'),
  ('programme', 'title', 'Practical Artificial Intelligence (AI) Technology Training', 'Artificial Intelligence (AI) Technology Practical Training'),
  ('programme', 'title', 'Practical Cloud Technology Training', 'Cloud Technology Practical Training'),
  ('category', 'name', 'Practical Artificial Intelligence Technology Training', 'Artificial Intelligence Technology Practical Training');

with changed as (
  update public.content_entries e
     set published = jsonb_set(e.published, array[n.field], to_jsonb(n.new_value)),
         published_version = coalesce(e.published_version, 0) + 1,
         updated_at = now()
    from _names n
   where e.kind = n.kind and e.published ->> n.field = n.old_value
  returning e.id, e.published_version, e.published, e.slug, e.path
)
insert into public.content_revisions (entry_id, version, data, action, slug, path, note)
select id, published_version, published, 'import', slug, path, 'Training display name standardised'
  from changed
on conflict (entry_id, version) do nothing;

update public.content_drafts d
   set data = jsonb_set(d.data, array[n.field], to_jsonb(n.new_value)),
       version = d.version + 1,
       updated_at = now()
  from public.content_entries e, _names n
 where d.entry_id = e.id and e.kind = n.kind and d.data ->> n.field = n.old_value;

-- Category SEO titles that embedded the previous names (same compare-and-set rule).
create temporary table _seo (old_value text, new_value text) on commit drop;
insert into _seo values
  ('Practical HR Training & Certification | HR Remedy India', 'HR Practical Training & Certification | HR Remedy India'),
  ('Practical Digital Marketing Training with AI | HR Remedy', 'Digital Marketing Practical Training with AI | HR Remedy'),
  ('Entrepreneurship Development Training | HR Remedy India', 'Entrepreneurship Practical Training | HR Remedy India');
update public.content_entries e set published = jsonb_set(e.published, '{seo,title}', to_jsonb(s.new_value)), published_version = coalesce(e.published_version, 0) + 1, updated_at = now()
  from _seo s where e.kind = 'category' and e.published #>> '{seo,title}' = s.old_value;
update public.content_drafts d set data = jsonb_set(d.data, '{seo,title}', to_jsonb(s.new_value)), version = d.version + 1, updated_at = now()
  from _seo s where d.data #>> '{seo,title}' = s.old_value;
