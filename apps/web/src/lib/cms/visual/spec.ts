/**
 * Visual CMS: plain-data types shared by the manifest, the server and the editor.
 * Nothing here may hold functions: specs are passed to client components as props.
 */

export type VisualFieldType = 'text' | 'textarea' | 'lines' | 'link' | 'image' | 'video' | 'items' | 'bool' | 'number';

export interface LinkValue {
  label: string;
  href: string;
}
/** A media-library image (or an existing site photo name), with accessibility and crop data. */
export interface ImageValue {
  src: string;
  alt: string;
  decorative: boolean;
  caption: string;
  /** Focal point, percent from the left/top. Drives object-position on responsive crops. */
  focalX: number;
  focalY: number;
}
export interface VideoValue {
  youtubeId: string;
  title: string;
  transcriptUrl: string;
}

export interface FieldSpec {
  id: string;
  label: string;
  type: VisualFieldType;
  default: unknown;
  /** Maximum characters (text), or maximum entries (lines/items). Derived from the layout. */
  max?: number;
  min?: number;
  required?: boolean;
  /** Sub-field that older records may not have: a missing value is allowed. */
  optional?: boolean;
  hint?: string;
  /** Sub-fields of one repeatable item (type "items"). Any type except video. */
  itemFields?: FieldSpec[];
  /** Label used for one repeatable item, e.g. "fact". */
  itemLabel?: string;
}

/**
 * How a section is controlled:
 * - editable: every field here is edited in the CMS.
 * - partial: the copy is editable; the data, logic or layout inside it stay in code (see `codeNote`).
 * - code: shown in the blueprint for orientation only (component, data set or application logic).
 */
export type SectionControl = 'editable' | 'partial' | 'code';

export interface SectionSpec {
  id: string;
  label: string;
  /** Short component family name shown in the outline (Hero, Statistics, Cards, FAQ…). */
  kind: string;
  /** Source component path (developer reference). */
  component: string;
  /** CSS selector of the rendered element, used to outline and scroll to it in the preview. */
  selector: string;
  control: SectionControl;
  fields: FieldSpec[];
  /** Can be hidden by an editor. Required sections (page heading, legal text) cannot. */
  optional?: boolean;
  /** Contains the page's only H1. Cannot be hidden, moved away from first place or emptied. */
  heading?: boolean;
  /** Shared block id when this section is edited once for the whole site. */
  shared?: string;
  /** Editor key of the shared template that holds the content shown here, e.g. `t:shared-sections`. */
  editIn?: string;
  codeNote?: string;
}

export type TemplateGroup = 'home' | 'shared' | 'training' | 'information' | 'tools' | 'articles' | 'policies' | 'landing' | 'utility';

/**
 * Where a template's values are stored:
 * - layout: a `page` entry at `route` with `layout.blocks` (ordered sections + field overrides).
 * - shared: a `setting` entry (`shared-<id>`) with `layout.blocks`; publishers only.
 * - entity: fields of an existing structured record (programme, category, article). Field ids are document paths.
 */
export type TemplateBinding = 'layout' | 'shared' | 'entity';

export interface TemplateSpec {
  id: string;
  label: string;
  group: TemplateGroup;
  /** Public route, or route pattern for entity templates (e.g. /training/[category]/[slug]). */
  route: string;
  binding: TemplateBinding;
  /** Entity kind for entity templates. */
  entityKind?: 'programme' | 'category' | 'article';
  /** Sections may be reordered (the renderer iterates the stored order). */
  reorderable: boolean;
  /** Curated custom block types an editor may add. Empty: none. */
  addable: CustomBlockType[];
  sections: SectionSpec[];
  /** Tokens the renderer fills in at render time, e.g. {foundingYear}. Shown to editors as hints. */
  tokens?: string[];
  /** Current, code-controlled SEO values. Shown as inherited; never changed from the visual editor. */
  seo?: { title: string; description: string };
  note?: string;
  /** Editor key of the page shown while editing a shared template. Default: the home page. */
  preview?: string;
}

// ── Curated custom blocks ──────────────────────────────────────────────────
export const CUSTOM_BLOCK_TYPES = ['text', 'callout', 'faq', 'cta'] as const;
export type CustomBlockType = (typeof CUSTOM_BLOCK_TYPES)[number];

export const CUSTOM_BLOCKS: Record<CustomBlockType, { label: string; description: string; fields: FieldSpec[] }> = {
  text: {
    label: 'Text section',
    description: 'A heading with paragraphs.',
    fields: [
      { id: 'heading', label: 'Heading', type: 'text', default: '', max: 120, required: true },
      { id: 'paragraphs', label: 'Paragraphs', type: 'lines', default: [], max: 12, hint: 'One paragraph per line.' },
    ],
  },
  callout: {
    label: 'Callout',
    description: 'A highlighted note with an optional link.',
    fields: [
      { id: 'title', label: 'Title', type: 'text', default: '', max: 100, required: true },
      { id: 'body', label: 'Text', type: 'textarea', default: '', max: 600 },
      { id: 'link', label: 'Link', type: 'link', default: { label: '', href: '' } },
    ],
  },
  faq: {
    label: 'Questions and answers',
    description: 'An accordion of questions.',
    fields: [
      { id: 'heading', label: 'Heading', type: 'text', default: 'Questions', max: 120, required: true },
      {
        id: 'items',
        label: 'Questions',
        type: 'items',
        itemLabel: 'question',
        default: [],
        max: 20,
        itemFields: [
          { id: 'q', label: 'Question', type: 'text', default: '', max: 300, required: true },
          { id: 'a', label: 'Answer', type: 'textarea', default: '', max: 2000, required: true },
        ],
      },
    ],
  },
  cta: {
    label: 'Call to action band',
    description: 'A heading, a sentence and one button.',
    fields: [
      { id: 'heading', label: 'Heading', type: 'text', default: '', max: 120, required: true },
      { id: 'body', label: 'Text', type: 'textarea', default: '', max: 400 },
      { id: 'button', label: 'Button', type: 'link', default: { label: 'Talk to a Counsellor', href: '/counselling' } },
    ],
  },
};

// ── Stored shape ───────────────────────────────────────────────────────────
/** One stored block. `fields` holds only values set in the CMS: a missing key means "use the code default". */
export interface StoredBlock {
  id: string;
  /** Custom block type; absent for sections defined by the template. */
  type?: CustomBlockType;
  visible: boolean;
  /** Archived custom blocks are kept (restorable) but never rendered. */
  archived?: boolean;
  fields: Record<string, unknown>;
}
export interface StoredLayout {
  schema: 1;
  blocks: StoredBlock[];
}

/** One section after merging stored values over code defaults (what the renderer and editor see). */
export interface ResolvedBlock {
  id: string;
  type?: CustomBlockType;
  visible: boolean;
  archived?: boolean;
  fields: Record<string, unknown>;
}

export const LAYOUT_SCHEMA_VERSION = 1 as const;
