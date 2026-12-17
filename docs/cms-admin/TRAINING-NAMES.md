# Training display names

Convention: `<Area> Practical Training` (category) and `<Skill> Practical Training` (programme).
Formal qualifications keep their official names (PG Diploma in Human Resource Management,
PG Diploma in Clinical Research, every "Master Certification …", Google Analytics Certification
Training, Entrepreneurship Development Programme, Start Up India programmes).

| Kind | Previous | New |
|---|---|---|
| category | Practical HR Training | HR Practical Training |
| category | Practical Digital Marketing Training | Digital Marketing Practical Training |
| category | Practical Clinical Research Training | Clinical Research Practical Training |
| category | Practical Pharmaceutical Training | Pharmaceutical Practical Training |
| category | Practical Data Science Training | Data Science & AI Practical Training |
| category | Entrepreneurship Development Training | Entrepreneurship Practical Training |
| programme | Digital HR Training | Digital HR Practical Training |
| programme | Search Engine Optimisation (SEO) Training | SEO Practical Training |
| programme | Social Media Marketing Training | Social Media Marketing Practical Training |
| programme | Google Ads (SEM) Training | Google Ads (SEM) Practical Training |
| programme | Affiliate Marketing Training | Affiliate Marketing Practical Training |
| programme | Advanced Meta Ads Training | Meta Ads Practical Training |
| programme | Clinical Trials / Clinical Data Management / Pharmacovigilance / Medical Coding / Regulatory Affairs / Medical Writing Training | … Practical Training |
| programme | Python / Machine Learning / Artificial Intelligence / Deep Learning / Generative AI Training | … Practical Training |
| programme | Data Analytics and Visualisation | Data Analytics and Visualisation Practical Training |
| programme | Business Start-up Training | Business Start-up Practical Training |
| draft areas | Practical Finance Training etc. (9 proposed areas) | Finance Practical Training etc. |
| category (draft area) | Practical Artificial Intelligence Technology Training | Artificial Intelligence Technology Practical Training |

Unchanged: slugs, URLs, entry ids, programme codes, `leads.programme_label` on past enquiries,
analytics event values.

Where the change lives
- Repository fallback: `packages/content/src/{categories,programmes,landing}.ts`, `apps/web/src/lib/proto/*`.
- Supabase CMS: migration `20261217000100_training_display_names.sql`. It rewrites `published.name` /
  `published.title` (and the matching draft) only while the value still equals the previous default,
  adds a revision per published change, and is safe to re-run (second run changes 0 rows).

Rollback
- Per entry: CMS → entry → History → restore the revision before "Training display name standardised".
- Bulk: run the same SQL with old/new columns swapped (compare-and-set keeps later custom edits).
- Future renames: edit the name in the CMS; no code change needed.
