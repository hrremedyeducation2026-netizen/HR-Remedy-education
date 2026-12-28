// The one register of tool logos. Every place that shows a tool looks its logo up here, so a tool has the same logo everywhere.
// Files are the owners' own artwork in public/images/tools; where each came from is in tool-logo-sources.json.
// A tool without a logo here shows its name only. Never add a stand-in icon, initials or a redrawn mark.
// The one approved exception is SQL: a language without a logo, shown with a general database icon (`icon: true`).

export interface ToolLogoEntry {
  id: string;
  name: string;
  /** Address of the local file. */
  src: string;
  /** For uses without the name beside it. */
  alt: string;
  /** Other names people type for the same tool. */
  aliases: string[];
  /** A general icon drawn for this site, not a brand's logo. */
  icon?: true;
}
const E = (id: string, name: string, file: string, aliases: string[] = []): ToolLogoEntry => ({ id, name, src: `/images/tools/${file}`, alt: `${name} logo`, aliases });

export const TOOL_LOGOS: Record<string, ToolLogoEntry> = Object.fromEntries([
  E('excel', 'Microsoft Excel', 'microsoft-excel.svg', ['Excel', 'MS Excel', 'Advanced Excel', 'Microsoft Office Excel']),
  E('powerbi', 'Microsoft Power BI', 'microsoft-power-bi.svg', ['Power BI', 'MS Power BI']),
  E('teams', 'Microsoft Teams', 'microsoft-teams.svg', ['MS Teams', 'Teams']),
  E('dynamics', 'Microsoft Dynamics 365', 'microsoft-dynamics-365.svg', ['Dynamics 365', 'MS Dynamics 365']),
  E('msproject', 'Microsoft Project', 'microsoft-project.svg', ['MS Project']),
  E('azure', 'Microsoft Azure', 'microsoft-azure.svg', ['Azure']),
  E('vscode', 'Visual Studio Code', 'visual-studio-code.svg', ['VS Code']),
  E('workday', 'Workday', 'workday.svg'),
  E('keka', 'Keka', 'keka.svg'),
  E('greythr', 'greytHR', 'greythr.webp'),
  E('gworkspace', 'Google Workspace', 'google-workspace.svg', ['G Suite']),
  E('ahrefs', 'Ahrefs', 'ahrefs.svg'),
  E('gtrends', 'Google Trends', 'google-trends.webp'),
  E('tally', 'TallyPrime', 'tallyprime.svg', ['Tally', 'Tally ERP']),
  E('sas', 'SAS', 'sas.webp'),
  E('redcap', 'REDCap', 'redcap.svg'),
  E('medidata', 'Medidata Rave', 'medidata-rave.svg', ['Medidata', 'Medidata Rave EDC']),
  E('sap', 'SAP', 'sap.svg'),
  E('successfactors', 'SAP SuccessFactors', 'sap-successfactors.webp', ['SuccessFactors']),
  E('zoho', 'Zoho People', 'zoho-people.svg'),
  E('zohobooks', 'Zoho Books', 'zoho-books.svg'),
  E('linkedin', 'LinkedIn', 'linkedin.svg'),
  E('googleads', 'Google Ads', 'google-ads.svg', ['Google AdWords']),
  E('ga', 'Google Analytics', 'google-analytics.svg', ['Google Analytics 4', 'GA4']),
  E('gsc', 'Google Search Console', 'google-search-console.svg', ['Search Console']),
  E('gtm', 'Google Tag Manager', 'google-tag-manager.svg', ['GTM']),
  E('meta', 'Meta Ads Manager', 'meta-ads-manager.webp', ['Facebook Ads', 'Meta Ads']),
  E('canva', 'Canva', 'canva.svg'),
  E('wordpress', 'WordPress', 'wordpress.svg'),
  E('semrush', 'Semrush', 'semrush.svg'),
  E('mailchimp', 'Mailchimp', 'mailchimp.svg'),
  E('looker', 'Looker Studio', 'looker-studio.svg', ['Google Data Studio', 'Google Looker Studio', 'Data Studio']),
  E('chatgpt', 'ChatGPT', 'chatgpt.svg'),
  E('openai', 'OpenAI API', 'openai.svg', ['OpenAI']),
  E('gemini', 'Google Gemini', 'google-gemini.svg', ['Gemini']),
  E('hubspot', 'HubSpot', 'hubspot.svg'),
  E('salesforce', 'Salesforce', 'salesforce.svg'),
  E('gsheets', 'Google Sheets', 'google-sheets.svg'),
  E('quickbooks', 'QuickBooks', 'quickbooks.svg'),
  E('oracle', 'Oracle', 'oracle.svg'),
  E('oracleclinical', 'Oracle Clinical', 'oracle.svg'),
  E('argus', 'Oracle Argus Safety', 'oracle.svg', ['Argus Safety', 'Oracle Argus']),
  E('odoo', 'Odoo', 'odoo.svg'),
  E('jira', 'Jira', 'jira.svg'),
  E('trello', 'Trello', 'trello.svg'),
  E('asana', 'Asana', 'asana.svg'),
  E('notion', 'Notion', 'notion.svg'),
  E('r', 'R', 'r.svg', ['R Programming']),
  E('tableau', 'Tableau', 'tableau.svg'),
  E('mysql', 'MySQL', 'mysql.svg'),
  E('html5', 'HTML5', 'html5.svg', ['HTML']),
  E('css3', 'CSS3', 'css3.svg', ['CSS']),
  E('javascript', 'JavaScript', 'javascript.svg'),
  E('typescript', 'TypeScript', 'typescript.svg'),
  E('react', 'React', 'react.svg'),
  E('node', 'Node.js', 'nodejs.svg', ['Node']),
  E('python', 'Python', 'python.svg'),
  E('java', 'Java (OpenJDK)', 'openjdk.svg', ['Java', 'OpenJDK']),
  E('postgresql', 'PostgreSQL', 'postgresql.svg', ['Postgres']),
  E('mongodb', 'MongoDB', 'mongodb.svg'),
  E('github', 'GitHub', 'github.svg'),
  E('docker', 'Docker', 'docker.svg'),
  E('postman', 'Postman', 'postman.svg'),
  E('tensorflow', 'TensorFlow', 'tensorflow.svg'),
  E('pytorch', 'PyTorch', 'pytorch.svg'),
  E('jupyter', 'Jupyter', 'jupyter.svg', ['Jupyter Notebook']),
  E('huggingface', 'Hugging Face', 'hugging-face.svg'),
  E('langchain', 'LangChain', 'langchain.svg'),
  E('n8n', 'n8n', 'n8n.svg'),
  E('sklearn', 'scikit-learn', 'scikit-learn.svg', ['sklearn']),
  E('pandas', 'Pandas', 'pandas.svg'),
  E('numpy', 'NumPy', 'numpy.svg'),
  E('aws', 'Amazon Web Services', 'amazon-web-services.svg', ['AWS']),
  E('gcp', 'Google Cloud', 'google-cloud.svg', ['Google Cloud Platform', 'GCP']),
  E('kubernetes', 'Kubernetes', 'kubernetes.svg'),
  E('terraform', 'Terraform', 'terraform.svg'),
  E('linux', 'Linux', 'linux.svg'),
  E('ghactions', 'GitHub Actions', 'github-actions.svg'),
  E('jenkins', 'Jenkins', 'jenkins.svg'),
  E('grafana', 'Grafana', 'grafana.svg'),
  E('zohoapp', 'Zoho', 'zoho.svg'),
  E('buffer', 'Buffer', 'buffer.svg'),
  E('hootsuite', 'Hootsuite', 'hootsuite.svg'),
  E('yoast', 'Yoast SEO', 'yoast-seo.svg', ['Yoast']),
  E('woocommerce', 'WooCommerce', 'woocommerce.svg'),
  E('youtubestudio', 'YouTube Studio', 'youtube-studio.webp'),
  E('screamingfrog', 'Screaming Frog', 'screaming-frog.webp', ['Screaming Frog SEO Spider']),
  E('woorank', 'WooRank', 'woorank.webp'),
  E('ubersuggest', 'Ubersuggest', 'ubersuggest.webp'),
  E('spyfu', 'SpyFu', 'spyfu.webp'),
  E('seoquake', 'SEOquake', 'seoquake.webp'),
  E('seoptimer', 'SEOptimer', 'seoptimer.webp'),
  E('gtmetrix', 'GTmetrix', 'gtmetrix.webp'),
  E('matplotlib', 'Matplotlib', 'matplotlib.svg'),
  E('seaborn', 'Seaborn', 'seaborn.svg'),
  E('naukri', 'Naukri', 'naukri.webp'),
  E('foundit', 'Foundit', 'foundit.webp'),
  E('darwinbox', 'Darwinbox', 'darwinbox.svg'),
  E('copilot', 'Microsoft Copilot', 'microsoft-copilot.svg', ['Copilot']),
  E('metabusiness', 'Meta Business Suite', 'meta-business-suite.webp'),
  E('metapixel', 'Meta Pixel', 'meta.svg'),
  { ...E('sql', 'SQL', 'sql.svg'), alt: 'SQL database icon', icon: true as const },
].map((t) => [t.id, t]));

const plain = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const BY_NAME = new Map(Object.values(TOOL_LOGOS).flatMap((t) => [t.name, ...t.aliases].map((n) => [plain(n), t] as const)));

/** The entry for a tool name as written on a page: “Excel”, “MS Excel” and “Microsoft Excel” give the same one. */
export const logoByName = (name: string): ToolLogoEntry | undefined => BY_NAME.get(plain(name));
