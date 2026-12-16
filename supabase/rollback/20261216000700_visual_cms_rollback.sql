-- Reverses 20261216000700_visual_cms.sql. Drops only the two functions it added; no data is touched.
-- Stored page layouts (the `layout` key in content documents) are ignored by older application builds.
drop function if exists public.cms_delete_unpublished_entry(uuid);
drop function if exists public.cms_entry_dependencies(uuid);
