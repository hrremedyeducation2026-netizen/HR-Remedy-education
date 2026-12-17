-- Rollback for 20261217000100_training_display_names.sql: the same compare-and-set update with old and new
-- names swapped. Only rows still holding the new name change, so later admin edits are kept. Each restored
-- published row gets a new revision, so history is kept as well. Run manually, after approval:
--   psql "$DATABASE_URL" -f supabase/rollback/20261217000100_training_display_names_rollback.sql
begin;
create temporary table _names (kind public.content_kind, field text, old_value text, new_value text) on commit drop;
insert into _names values
  ('category', 'name', 'HR Practical Training', 'Practical HR Training'),
  ('category', 'name', 'Digital Marketing Practical Training', 'Practical Digital Marketing Training'),
  ('category', 'name', 'Clinical Research Practical Training', 'Practical Clinical Research Training'),
  ('category', 'name', 'Pharmaceutical Practical Training', 'Practical Pharmaceutical Training'),
  ('category', 'name', 'Data Science & AI Practical Training', 'Practical Data Science Training'),
  ('category', 'name', 'Entrepreneurship Practical Training', 'Entrepreneurship Development Training'),
  ('programme', 'title', 'Digital HR Practical Training', 'Digital HR Training'),
  ('programme', 'title', 'SEO Practical Training', 'Search Engine Optimisation (SEO) Training'),
  ('programme', 'title', 'Social Media Marketing Practical Training', 'Social Media Marketing Training'),
  ('programme', 'title', 'Google Ads (SEM) Practical Training', 'Google Ads (SEM) Training'),
  ('programme', 'title', 'Affiliate Marketing Practical Training', 'Affiliate Marketing Training'),
  ('programme', 'title', 'Meta Ads Practical Training', 'Advanced Meta Ads Training'),
  ('programme', 'title', 'Clinical Trials Practical Training', 'Clinical Trials Training'),
  ('programme', 'title', 'Clinical Data Management Practical Training', 'Clinical Data Management Training'),
  ('programme', 'title', 'Pharmacovigilance Practical Training', 'Pharmacovigilance Training'),
  ('programme', 'title', 'Medical Coding Practical Training', 'Medical Coding Training'),
  ('programme', 'title', 'Regulatory Affairs Practical Training', 'Regulatory Affairs Training'),
  ('programme', 'title', 'Medical Writing Practical Training', 'Medical Writing Training'),
  ('programme', 'title', 'Python Practical Training', 'Python Training'),
  ('programme', 'title', 'Machine Learning Practical Training', 'Machine Learning Training'),
  ('programme', 'title', 'Artificial Intelligence Practical Training', 'Artificial Intelligence Training'),
  ('programme', 'title', 'Deep Learning Practical Training', 'Deep Learning Training'),
  ('programme', 'title', 'Generative AI Practical Training', 'Generative AI Training'),
  ('programme', 'title', 'Business Start-up Practical Training', 'Business Start-up Training'),
  ('programme', 'title', 'Data Analytics and Visualisation Practical Training', 'Data Analytics and Visualisation'),
  ('programme', 'title', 'Finance Practical Training', 'Practical Finance Training'),
  ('programme', 'title', 'Supply Chain Management Practical Training', 'Practical Supply Chain Management Training'),
  ('programme', 'title', 'Marketing Practical Training', 'Practical Marketing Training'),
  ('programme', 'title', 'Operations Management Practical Training', 'Practical Operations Management Training'),
  ('programme', 'title', 'Healthcare Management Practical Training', 'Practical Healthcare Management Training'),
  ('programme', 'title', 'International Business Practical Training', 'Practical International Business Training'),
  ('programme', 'title', 'Information Technology Practical Training', 'Practical Information Technology Training'),
  ('programme', 'title', 'Artificial Intelligence (AI) Technology Practical Training', 'Practical Artificial Intelligence (AI) Technology Training'),
  ('programme', 'title', 'Cloud Technology Practical Training', 'Practical Cloud Technology Training'),
  ('category', 'name', 'Artificial Intelligence Technology Practical Training', 'Practical Artificial Intelligence Technology Training');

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
select id, published_version, published, 'import', slug, path, 'Training display name restored'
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
  ('HR Practical Training & Certification | HR Remedy India', 'Practical HR Training & Certification | HR Remedy India'),
  ('Digital Marketing Practical Training with AI | HR Remedy', 'Practical Digital Marketing Training with AI | HR Remedy'),
  ('Entrepreneurship Practical Training | HR Remedy India', 'Entrepreneurship Development Training | HR Remedy India');
update public.content_entries e set published = jsonb_set(e.published, '{seo,title}', to_jsonb(s.new_value)), published_version = coalesce(e.published_version, 0) + 1, updated_at = now()
  from _seo s where e.kind = 'category' and e.published #>> '{seo,title}' = s.old_value;
update public.content_drafts d set data = jsonb_set(d.data, '{seo,title}', to_jsonb(s.new_value)), version = d.version + 1, updated_at = now()
  from _seo s where d.data #>> '{seo,title}' = s.old_value;
commit;
