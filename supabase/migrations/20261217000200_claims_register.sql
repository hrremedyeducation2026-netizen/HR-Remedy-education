-- Claims register: one CMS entry (kind "metric") per homepage statistic, so management can edit the wording,
-- order and visibility, or replace a computed figure with a verified, evidenced one.
-- All five start as "computed": the site keeps counting them from the founding year, the client and employer
-- showcases, the awards list and the published catalogue, so this migration changes nothing on the page.
-- Idempotent: cms_import_batch skips any source_key that already exists, so CMS edits are never overwritten.
-- Rollback: archive the five entries in /admin (the page falls back to the computed defaults).

select public.cms_import_batch($json$[
  {"kind":"metric","slug":"years","source_key":"claim:years","status":"published","sort_order":0,
   "data":{"slug":"years","sortOrder":0,"featured":false,"name":"Years since founding","label":"years since HR Remedy India was founded","mode":"computed","value":"","prefix":"","suffix":"+","note":"Founded in 2007, Pune","description":"Current year minus the founding year (2007). Rolls over every January.","evidence":"Founding year 2007 as stated on hrremedyindia.com and in company records.","sourceUrl":"","verification":"verified","verifiedAt":"","reviewer":"","visible":true,"animate":true}},
  {"kind":"metric","slug":"clients","source_key":"claim:clients","status":"published","sort_order":1,
   "data":{"slug":"clients","sortOrder":1,"featured":false,"name":"Client organisations","label":"organisations listed as clients","mode":"computed","value":"","prefix":"","suffix":"","note":"From the client showcase on hrremedyindia.com","description":"Count of organisations in the client showcase. Never add it to the employer count.","evidence":"Client showcase on hrremedyindia.com (65 organisations when imported).","sourceUrl":"","verification":"verified","verifiedAt":"","reviewer":"","visible":true,"animate":true}},
  {"kind":"metric","slug":"alumni","source_key":"claim:alumni","status":"published","sort_order":2,
   "data":{"slug":"alumni","sortOrder":2,"featured":false,"name":"Alumni employers","label":"organisations where learners have worked","mode":"computed","value":"","prefix":"","suffix":"","note":"From “Our Students are working with”","description":"Count of organisations in the “Our Students are working with” list. Examples, not a placement guarantee.","evidence":"“Our Students are working with” list on hrremedyindia.com.","sourceUrl":"","verification":"verified","verifiedAt":"","reviewer":"","visible":true,"animate":true}},
  {"kind":"metric","slug":"awards","source_key":"claim:awards","status":"published","sort_order":3,
   "data":{"slug":"awards","sortOrder":3,"featured":false,"name":"Awards and recognitions","label":"awards and recognitions listed","mode":"computed","value":"","prefix":"","suffix":"","note":"","description":"Count of awards in the recognitions list; the note shows the first and last year.","evidence":"Awards listed on hrremedyindia.com.","sourceUrl":"","verification":"verified","verifiedAt":"","reviewer":"","visible":true,"animate":true}},
  {"kind":"metric","slug":"programmes","source_key":"claim:programmes","status":"published","sort_order":4,
   "data":{"slug":"programmes","sortOrder":4,"featured":false,"name":"Training programmes","label":"training programmes","mode":"computed","value":"","prefix":"","suffix":"","note":"","description":"Published programmes in the catalogue; the note names the number of training areas.","evidence":"Counted from the published catalogue.","sourceUrl":"","verification":"verified","verifiedAt":"","reviewer":"","visible":true,"animate":true}}
]$json$::jsonb);
