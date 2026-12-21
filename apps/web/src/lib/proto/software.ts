// Tools & Technologies You'll Explore. Logos come from the Simple Icons open-source collection
// (official brand marks and colours, unmodified). Brands that the collection does not carry are
// shown as a neutral name tile and flagged `logo: null`. Their official artwork must be supplied
// by management; it is never redrawn or generated.
// "named" = the tool is named on an HR Remedy India programme page. Everything else is listed
// as a common industry tool, not as confirmed curriculum.
import {
  siAmazonwebservices, siAsana, siCanva, siCss3, siDocker, siGithub, siGithubactions, siGooglecloud, siGooglegemini,
  siGoogleads, siGoogleanalytics, siGooglesearchconsole, siGooglesheets, siGoogletagmanager, siGrafana, siHtml5, siHubspot,
  siHuggingface, siJavascript, siJenkins, siJira, siJupyter, siKubernetes, siLangchain, siLinkedin, siLinux, siLooker,
  siMailchimp, siMeta, siMongodb, siN8n, siNodedotjs, siNotion, siNumpy, siOdoo, siOpenai, siOpenjdk, siOracle, siPandas,
  siPostgresql, siPostman, siPython, siPytorch, siQuickbooks, siR, siReact, siSalesforce, siSap, siScikitlearn, siSemrush,
  siGoogle, siTableau, siBuffer, siHootsuite, siYoast, siWoocommerce, siYoutube, siTensorflow, siTerraform, siTrello, siTypescript, siWordpress, siZoho, siMysql,
} from 'simple-icons';
import type { FamilyId } from './types';

export interface Logo { path: string; hex: string; }
export interface SoftwareTool { id: string; name: string; logo: Logo | null; purpose: string; application: string; activity: string; skills: string[]; /** Grouping in the technology library. */ category?: string; /** Where the mark or icon comes from. */ source?: string; }

const L = (i: { path: string; hex: string }): Logo => ({ path: i.path, hex: i.hex });
const T = (id: string, name: string, logo: Logo | null, purpose: string, application: string, activity: string, skills: string[]): SoftwareTool => ({ id, name, logo, purpose, application, activity, skills });

export const SOFTWARE: Record<string, SoftwareTool> = Object.fromEntries([
  T('excel', 'Microsoft Excel', null, 'Spreadsheets for calculation, analysis and reporting.', 'Payroll reporting, employee data management, budgets and business analysis.', 'Working with formulas, lookups, pivot tables and reports on sample business records.', ['Formulas', 'Lookups', 'Pivot tables', 'Charts']),
  T('powerbi', 'Microsoft Power BI', null, 'Business intelligence dashboards and reports.', 'Turning HR, finance and operations data into interactive dashboards for managers.', 'Building a dashboard from a sample dataset and publishing a report.', ['Data modelling', 'Visuals', 'DAX basics', 'Storytelling']),
  T('teams', 'Microsoft Teams', null, 'Workplace chat, meetings and collaboration.', 'Running interviews, team meetings and day-to-day communication.', 'Scheduling and running a mock interview call.', ['Professional communication', 'Meeting etiquette']),
  T('dynamics', 'Microsoft Dynamics 365', null, 'Enterprise resource planning and CRM software.', 'Managing purchasing, inventory and customer processes in larger organisations.', 'Walking through a purchase-to-pay process.', ['ERP workflows', 'Process thinking']),
  T('msproject', 'Microsoft Project', null, 'Project scheduling and resource planning.', 'Planning timelines, dependencies and resources for projects.', 'Building a project schedule with milestones.', ['Scheduling', 'Dependencies', 'Resource planning']),
  T('azure', 'Microsoft Azure', null, 'Cloud computing platform.', 'Hosting applications, databases and enterprise workloads.', 'Exploring compute, storage and networking concepts.', ['Cloud fundamentals', 'Identity', 'Networking']),
  T('vscode', 'Visual Studio Code', null, 'Code editor used by most development teams.', 'Writing, debugging and reviewing code.', 'Setting up a project and debugging a sample application.', ['Debugging', 'Extensions', 'Version control']),
  T('workday', 'Workday', null, 'Human capital management software.', 'Managing employee records, recruitment and HR processes in large companies.', 'Walking through an employee lifecycle workflow.', ['HRMS concepts', 'Employee lifecycle']),
  T('keka', 'Keka', null, 'HR and payroll software.', 'Attendance, leave and payroll processing in Indian companies.', 'Reviewing a sample payroll run.', ['Payroll workflow', 'Attendance']),
  T('greythr', 'greytHR', null, 'HR and payroll software.', 'Payroll, statutory compliance and employee self-service.', 'Mapping attendance to payroll inputs.', ['Payroll inputs', 'Compliance']),
  T('gworkspace', 'Google Workspace', L(siGoogle), 'Email, documents and collaboration.', 'Shared documents, calendars and communication across teams.', 'Collaborating on a shared document and calendar.', ['Collaboration', 'Documentation']),
  T('ahrefs', 'Ahrefs', null, 'SEO research and backlink analysis.', 'Researching keywords, competitors and links for websites.', 'Analysing keywords for a sample business.', ['Keyword research', 'Link analysis']),
  T('gtrends', 'Google Trends', L(siGoogle), 'Search interest over time.', 'Spotting seasonal demand and market interest.', 'Comparing search interest for two products.', ['Market research', 'Trend analysis']),
  T('tally', 'TallyPrime', null, 'Accounting and GST software widely used in India.', 'Bookkeeping, GST invoices and statutory reports for businesses.', 'Recording vouchers and viewing a trial balance on sample data.', ['Vouchers', 'GST', 'Reports']),
  T('sas', 'SAS', null, 'Statistical analysis software.', 'Analysing clinical trial and healthcare data.', 'Reading a sample statistical output.', ['Statistics', 'Clinical data']),
  T('redcap', 'REDCap', null, 'Research data capture platform.', 'Collecting and managing clinical research data.', 'Designing a simple data collection form.', ['Data capture', 'CRF design']),
  T('medidata', 'Medidata Rave', null, 'Clinical trial data management system.', 'Entering, cleaning and querying clinical trial data.', 'Walking through a data query workflow.', ['EDC concepts', 'Data queries']),
  T('sql', 'SQL', null, 'The standard language for working with relational data.', 'Querying business data for reports and analysis.', 'Writing queries to answer business questions.', ['Joins', 'Aggregations', 'Filtering']),
  T('sap', 'SAP', L(siSap), 'Enterprise software for finance, HR, supply chain and operations.', 'Running core processes such as purchasing, payroll and accounting in large organisations.', 'Walking through a sample business process.', ['ERP concepts', 'Process flows']),
  T('successfactors', 'SAP SuccessFactors', L(siSap), 'Cloud HR software from SAP.', 'Recruitment, performance and employee records in large companies.', 'Exploring an HR workflow from requisition to hire.', ['HRMS concepts', 'Recruitment workflow']),
  T('zoho', 'Zoho People', L(siZoho), 'HR management software.', 'Attendance, leave and employee records.', 'Setting up a sample leave policy.', ['HR records', 'Leave management']),
  T('zohobooks', 'Zoho Books', L(siZoho), 'Online accounting software.', 'Invoices, expenses and GST for small businesses.', 'Raising an invoice and recording an expense.', ['Invoicing', 'Expenses']),
  T('linkedin', 'LinkedIn', L(siLinkedin), 'Professional network.', 'Sourcing candidates, employer branding and professional networking.', 'Searching for candidates with filters for a sample role.', ['Sourcing', 'Professional branding']),
  T('googleads', 'Google Ads', L(siGoogleads), 'Search and display advertising.', 'Running paid campaigns that bring leads and sales.', 'Planning a campaign structure and budget for a business goal.', ['Campaign setup', 'Keywords', 'Bidding']),
  T('ga', 'Google Analytics', L(siGoogleanalytics), 'Website and app analytics.', 'Measuring traffic, conversions and user behaviour.', 'Reading a sample report and listing insights.', ['Traffic analysis', 'Conversions']),
  T('gsc', 'Google Search Console', L(siGooglesearchconsole), 'Search performance and indexing.', 'Monitoring how a website appears in Google Search.', 'Reviewing queries and pages in a sample report.', ['SEO monitoring', 'Indexing']),
  T('gtm', 'Google Tag Manager', L(siGoogletagmanager), 'Tag management for websites.', 'Adding tracking for analytics and ads without code changes.', 'Planning tags for a sign-up form.', ['Tracking plans', 'Events']),
  T('meta', 'Meta Ads Manager', L(siMeta), 'Advertising on Facebook and Instagram.', 'Running social media campaigns for awareness and leads.', 'Choosing an objective and audience for a campaign.', ['Audiences', 'Objectives', 'Creatives']),
  T('canva', 'Canva', L(siCanva), 'Online design tool.', 'Creating social posts, presentations and marketing material.', 'Designing a set of social posts from a brief.', ['Visual design', 'Brand consistency']),
  T('wordpress', 'WordPress', L(siWordpress), 'Website content management system.', 'Building and updating business websites and blogs.', 'Publishing an optimised blog post.', ['Content management', 'On-page SEO']),
  T('semrush', 'Semrush', L(siSemrush), 'SEO and competitive research.', 'Keyword research, site audits and competitor analysis.', 'Running a sample site audit.', ['Keyword research', 'Site audits']),
  T('mailchimp', 'Mailchimp', L(siMailchimp), 'Email marketing platform.', 'Newsletters and automated email journeys.', 'Drafting a three-email welcome sequence.', ['Email campaigns', 'Segmentation']),
  T('looker', 'Looker Studio', L(siLooker), 'Reporting dashboards.', 'Combining marketing data into client-ready reports.', 'Building a simple marketing dashboard.', ['Reporting', 'Data visualisation']),
  T('chatgpt', 'ChatGPT', L(siOpenai), 'AI assistant.', 'Research, drafting and idea generation, checked by a person.', 'Using prompts for research and first drafts.', ['Prompt writing', 'Fact-checking']),
  T('openai', 'OpenAI API', L(siOpenai), 'Access to AI models from code.', 'Building AI features into applications.', 'Calling a model from a small application.', ['API integration', 'Prompting']),
  T('gemini', 'Google Gemini', L(siGooglegemini), 'AI models and assistant from Google.', 'Building and using generative AI features.', 'Comparing outputs for a business task.', ['Generative AI', 'Evaluation']),
  T('hubspot', 'HubSpot', L(siHubspot), 'CRM and marketing automation.', 'Managing leads, contacts and marketing campaigns.', 'Moving a lead through a sample sales pipeline.', ['CRM', 'Lead management']),
  T('salesforce', 'Salesforce', L(siSalesforce), 'Customer relationship management.', 'Managing sales pipelines and customer data.', 'Reviewing a sample sales pipeline.', ['CRM', 'Pipeline management']),
  T('gsheets', 'Google Sheets', L(siGooglesheets), 'Online spreadsheets.', 'Shared trackers, budgets and reports.', 'Building a shared tracker with formulas.', ['Formulas', 'Collaboration']),
  T('quickbooks', 'QuickBooks', L(siQuickbooks), 'Accounting software.', 'Bookkeeping and invoicing for small businesses.', 'Recording transactions for a sample month.', ['Bookkeeping', 'Invoicing']),
  T('oracle', 'Oracle', L(siOracle), 'Enterprise databases and business applications.', 'Supply chain, finance and database systems in large organisations.', 'Walking through an order-to-delivery process.', ['ERP concepts', 'Databases']),
  T('oracleclinical', 'Oracle Clinical', L(siOracle), 'Clinical data management system.', 'Managing data for clinical trials.', 'Walking through a data entry and query cycle.', ['Clinical data', 'Data queries']),
  T('argus', 'Oracle Argus Safety', L(siOracle), 'Drug safety case management.', 'Processing adverse event reports in pharmacovigilance.', 'Walking through a sample safety case.', ['Case processing', 'Safety reporting']),
  T('odoo', 'Odoo', L(siOdoo), 'Open-source ERP.', 'Inventory, purchasing and sales for growing businesses.', 'Recording a purchase and stock receipt.', ['Inventory', 'Purchasing']),
  T('jira', 'Jira', L(siJira), 'Work tracking for teams.', 'Planning sprints, tracking tasks and bugs.', 'Creating and prioritising tickets for a sprint.', ['Task tracking', 'Agile']),
  T('trello', 'Trello', L(siTrello), 'Visual task boards.', 'Tracking work across simple workflows.', 'Organising a project on a board.', ['Task management']),
  T('asana', 'Asana', L(siAsana), 'Work and project management.', 'Coordinating tasks, owners and deadlines.', 'Planning a launch with tasks and owners.', ['Coordination', 'Deadlines']),
  T('notion', 'Notion', L(siNotion), 'Notes, documents and lightweight databases.', 'Planning, documentation and simple trackers.', 'Building a business plan workspace.', ['Documentation', 'Planning']),
  T('r', 'R', L(siR), 'Language for statistics and data analysis.', 'Statistical analysis in research and analytics.', 'Summarising a sample dataset.', ['Statistics', 'Data analysis']),
  T('tableau', 'Tableau', L(siTableau), 'Data visualisation.', 'Interactive dashboards for business data.', 'Building a sales dashboard.', ['Visualisation', 'Dashboards']),
  T('mysql', 'MySQL', L(siMysql), 'Relational database.', 'Storing and querying application data.', 'Writing queries on a sample database.', ['SQL', 'Schemas']),
  T('html5', 'HTML5', L(siHtml5), 'The structure of every web page.', 'Building accessible, semantic web pages.', 'Marking up a page from a design.', ['Semantic HTML', 'Accessibility']),
  T('css3', 'CSS3', L(siCss3), 'Styling and layout for the web.', 'Responsive layouts and visual design.', 'Making a layout responsive with Grid and Flexbox.', ['Flexbox', 'Grid', 'Responsive design']),
  T('javascript', 'JavaScript', L(siJavascript), 'The programming language of the web.', 'Interactive pages and full stack applications.', 'Adding validation and interactivity to a form.', ['DOM', 'Async code', 'APIs']),
  T('typescript', 'TypeScript', L(siTypescript), 'JavaScript with types.', 'Building larger applications with fewer bugs.', 'Typing a small application.', ['Types', 'Interfaces']),
  T('react', 'React', L(siReact), 'Library for building user interfaces.', 'Component-based web applications.', 'Building a component-based page.', ['Components', 'State', 'Hooks']),
  T('node', 'Node.js', L(siNodedotjs), 'JavaScript on the server.', 'APIs and backend services.', 'Writing a REST API.', ['APIs', 'Async I/O']),
  T('python', 'Python', L(siPython), 'Versatile programming language.', 'Backend services, data analysis, automation and AI.', 'Writing scripts and notebooks on sample data.', ['Scripting', 'Data handling']),
  T('java', 'Java (OpenJDK)', L(siOpenjdk), 'Enterprise programming language.', 'Backend systems in banking and large companies.', 'Writing a small service with classes and tests.', ['OOP', 'Backend basics']),
  T('postgresql', 'PostgreSQL', L(siPostgresql), 'Relational database.', 'Reliable data storage for applications.', 'Designing tables and writing queries.', ['SQL', 'Schema design']),
  T('mongodb', 'MongoDB', L(siMongodb), 'Document database.', 'Flexible data storage for applications.', 'Storing and querying documents.', ['Documents', 'Queries']),
  T('github', 'GitHub', L(siGithub), 'Code hosting and collaboration.', 'Version control, code review and team workflows.', 'Opening and reviewing a pull request.', ['Git', 'Code review']),
  T('docker', 'Docker', L(siDocker), 'Containers for applications.', 'Packaging and running applications consistently.', 'Containerising a web application.', ['Images', 'Containers']),
  T('postman', 'Postman', L(siPostman), 'API testing and documentation.', 'Testing and documenting APIs.', 'Testing endpoints of a sample API.', ['API testing', 'Requests']),
  T('tensorflow', 'TensorFlow', L(siTensorflow), 'Machine learning framework.', 'Training and deploying models.', 'Training a simple neural network.', ['Model training']),
  T('pytorch', 'PyTorch', L(siPytorch), 'Machine learning framework.', 'Research and production deep learning.', 'Training a small model.', ['Tensors', 'Model training']),
  T('jupyter', 'Jupyter', L(siJupyter), 'Interactive notebooks.', 'Exploring data and documenting analysis.', 'Analysing a dataset in a notebook.', ['Exploration', 'Documentation']),
  T('huggingface', 'Hugging Face', L(siHuggingface), 'Hub for AI models and datasets.', 'Finding and using pre-trained models.', 'Running a pre-trained text model.', ['Model reuse', 'NLP']),
  T('langchain', 'LangChain', L(siLangchain), 'Framework for LLM applications.', 'Building retrieval and agent applications.', 'Building a document question-answering app.', ['RAG', 'Agents']),
  T('n8n', 'n8n', L(siN8n), 'Workflow automation.', 'Connecting apps and AI into automated workflows.', 'Automating lead capture and routing.', ['Automation', 'Integrations']),
  T('sklearn', 'scikit-learn', L(siScikitlearn), 'Machine learning library.', 'Classical ML models for business data.', 'Training and evaluating a classifier.', ['Model selection', 'Evaluation']),
  T('pandas', 'Pandas', L(siPandas), 'Data analysis library.', 'Cleaning and analysing tabular data.', 'Cleaning a messy dataset.', ['Data cleaning', 'Grouping']),
  T('numpy', 'NumPy', L(siNumpy), 'Numerical computing library.', 'Fast calculations on arrays of data.', 'Working with arrays and statistics.', ['Arrays', 'Numerics']),
  T('aws', 'Amazon Web Services', L(siAmazonwebservices), 'Cloud computing platform.', 'Hosting applications, storage and databases.', 'Exploring compute, storage and networking concepts.', ['Cloud fundamentals', 'Services overview']),
  T('gcp', 'Google Cloud', L(siGooglecloud), 'Cloud computing platform.', 'Hosting applications, data and AI workloads.', 'Exploring core cloud services.', ['Cloud fundamentals']),
  T('kubernetes', 'Kubernetes', L(siKubernetes), 'Container orchestration.', 'Running containers at scale.', 'Deploying an app to a cluster.', ['Deployments', 'Services']),
  T('terraform', 'Terraform', L(siTerraform), 'Infrastructure as code.', 'Creating cloud infrastructure from code.', 'Writing a small environment in code.', ['IaC', 'Modules']),
  T('linux', 'Linux', L(siLinux), 'Server operating system.', 'Running most servers and cloud workloads.', 'Managing users, services and logs.', ['Shell', 'Permissions']),
  T('ghactions', 'GitHub Actions', L(siGithubactions), 'CI/CD automation.', 'Testing and deploying code automatically.', 'Building a test-and-deploy pipeline.', ['CI/CD', 'Automation']),
  T('jenkins', 'Jenkins', L(siJenkins), 'Automation server for CI/CD.', 'Build and deployment pipelines.', 'Running a build pipeline.', ['Pipelines']),
  T('grafana', 'Grafana', L(siGrafana), 'Monitoring dashboards.', 'Watching system health and alerts.', 'Building a monitoring dashboard.', ['Metrics', 'Alerts']),
  // ── Tools named in the official brochures (2026). Marks are Simple Icons (CC0) where the collection has the brand;
  // every other product shows a neutral semantic icon with its full name until management supplies approved artwork.
  T('zohoapp', 'Zoho', L(siZoho), 'Business software suite.', 'CRM, marketing and operations workflows.', 'Using the suite as shown in the brochure.', ['CRM']),
  T('buffer', 'Buffer', L(siBuffer), 'Social media scheduling.', 'Planning and publishing social posts.', 'Scheduling a month of posts.', ['Scheduling']),
  T('hootsuite', 'Hootsuite', L(siHootsuite), 'Social media management.', 'Publishing and monitoring several social accounts.', 'Managing a content calendar.', ['Scheduling', 'Monitoring']),
  T('yoast', 'Yoast SEO', L(siYoast), 'WordPress SEO plugin.', 'Optimising page titles, descriptions and readability.', 'Optimising a page in WordPress.', ['On-page SEO']),
  T('woocommerce', 'WooCommerce', L(siWoocommerce), 'Online store plugin for WordPress.', 'Running a small online shop.', 'Setting up a product page.', ['E-commerce']),
  T('youtubestudio', 'YouTube Studio', L(siYoutube), 'Channel management for YouTube.', 'Uploading, optimising and measuring videos.', 'Reviewing channel analytics.', ['Video SEO']),
  T('screamingfrog', 'Screaming Frog', null, 'Website crawler for SEO audits.', 'Finding broken links and missing tags.', 'Crawling a sample site.', ['Technical SEO']),
  T('woorank', 'WooRank', null, 'Website SEO review.', 'Quick SEO scoring of a site.', 'Reviewing a sample site.', ['SEO audit']),
  T('ubersuggest', 'Ubersuggest', null, 'Keyword research.', 'Finding keyword ideas and volumes.', 'Building a keyword list.', ['Keywords']),
  T('spyfu', 'SpyFu', null, 'Competitor keyword research.', 'Seeing which keywords competitors use.', 'Comparing two competitors.', ['Competitor research']),
  T('seoquake', 'SEOquake', null, 'Browser SEO toolbar.', 'Checking SEO signals on any page.', 'Auditing a page.', ['On-page SEO']),
  T('seoptimer', 'SEOptimer', null, 'Website SEO audit.', 'Generating a site audit report.', 'Running an audit.', ['SEO audit']),
  T('gtmetrix', 'GTmetrix', null, 'Page speed testing.', 'Measuring and improving page load speed.', 'Testing a page.', ['Performance']),
  T('matplotlib', 'Matplotlib', null, 'Python charting library.', 'Plotting data in Python.', 'Drawing charts from a dataset.', ['Charts']),
  T('seaborn', 'Seaborn', null, 'Python statistical charts.', 'Drawing statistical charts in Python.', 'Charting a dataset.', ['Charts']),
  T('naukri', 'Naukri', null, 'Job portal.', 'Sourcing candidates.', 'Practising candidate search.', ['Sourcing']),
  T('foundit', 'Foundit', null, 'Job portal.', 'Sourcing candidates.', 'Practising candidate search.', ['Sourcing']),
  T('darwinbox', 'Darwinbox', null, 'HRMS platform.', 'Core HR, leave and payroll workflows.', 'Working through sample HRMS workflows.', ['HRMS']),
  T('copilot', 'Microsoft Copilot', null, 'AI assistant.', 'Drafting and analysing with AI.', 'Using AI assistance on HR tasks.', ['AI assistance']),
].map((t) => [t.id, t]));

/** Tools per training area. `named` must appear on an HR Remedy India programme page. */
export const FAMILY_TOOLS: Record<FamilyId, { named: string[]; common: string[] }> = {
  hr: { named: ['excel', 'powerbi'], common: ['successfactors', 'zoho', 'keka', 'greythr', 'workday', 'linkedin', 'teams', 'gworkspace'] },
  dm: { named: ['googleads', 'chatgpt'], common: ['ga', 'gsc', 'gtm', 'meta', 'canva', 'wordpress', 'semrush', 'ahrefs', 'mailchimp', 'looker'] },
  cr: { named: [], common: ['excel', 'sas', 'r', 'redcap', 'medidata', 'oracleclinical'] },
  pharma: { named: [], common: ['excel', 'sap', 'argus', 'powerbi'] },
  ds: { named: ['python'], common: ['r', 'sql', 'tableau', 'powerbi', 'jupyter', 'pandas', 'numpy', 'tensorflow', 'sklearn'] },
  ent: { named: [], common: ['canva', 'gsheets', 'zohobooks', 'quickbooks', 'hubspot', 'wordpress', 'notion'] },
  fin: { named: [], common: ['excel', 'tally', 'sap', 'powerbi', 'zohobooks', 'quickbooks', 'gsheets'] },
  scm: { named: [], common: ['sap', 'oracle', 'excel', 'powerbi', 'dynamics', 'odoo'] },
  mkt: { named: [], common: ['canva', 'hubspot', 'salesforce', 'ga', 'excel', 'gtrends', 'linkedin'] },
  ops: { named: [], common: ['excel', 'powerbi', 'sap', 'jira', 'trello', 'asana', 'msproject'] },
  hcm: { named: [], common: ['excel', 'powerbi', 'gworkspace', 'sap'] },
  ib: { named: [], common: ['excel', 'tally', 'sap', 'gsheets'] },
  it: { named: [], common: ['html5', 'css3', 'javascript', 'typescript', 'react', 'node', 'python', 'java', 'postgresql', 'mongodb', 'github', 'docker', 'vscode', 'postman'] },
  ai: { named: [], common: ['python', 'tensorflow', 'pytorch', 'jupyter', 'huggingface', 'langchain', 'openai', 'gemini', 'n8n', 'sklearn', 'pandas', 'numpy'] },
  cloud: { named: [], common: ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'linux', 'ghactions', 'jenkins', 'grafana'] },
};

/**
 * Tools taught per programme, from the official brochures. Ids point into SOFTWARE; names printed in the
 * brochure but not software (MedDRA, WHODD dictionaries; techniques such as Boolean search) stay in the page's text list.
 * "Google Data Studio" (brochure) is Looker Studio today; "Facebook Ads" is Meta Ads Manager. The CMS can override any of this.
 */
export const PROGRAMME_TOOLS: Record<string, { named: string[]; common: string[] }> = {
  'advanced-hr-practices': { named: ['excel', 'powerbi'], common: [] },
  'data-analytics': { named: ['excel', 'sql', 'python', 'pandas', 'numpy', 'matplotlib', 'seaborn', 'powerbi', 'tableau'], common: [] },
  'digital-marketing-with-ai': { named: ['buffer', 'zohoapp', 'canva', 'semrush', 'mailchimp', 'ahrefs', 'gtrends', 'hubspot', 'hootsuite', 'yoast', 'googleads', 'screamingfrog', 'wordpress', 'woorank', 'ubersuggest', 'spyfu', 'gsc', 'looker', 'seoquake', 'meta', 'youtubestudio', 'woocommerce', 'seoptimer', 'ga', 'gtmetrix'], common: [] },
  generalist: { named: ['naukri', 'foundit', 'keka', 'darwinbox', 'excel'], common: [] },
  'pg-diploma-hrm': { named: ['naukri', 'foundit', 'keka', 'darwinbox', 'excel', 'powerbi', 'chatgpt', 'copilot'], common: [] },
  'pg-diploma-data-science': { named: ['excel', 'sql', 'python', 'pandas', 'numpy', 'matplotlib', 'seaborn', 'powerbi', 'tensorflow', 'pytorch', 'chatgpt', 'aws', 'azure', 'gcp'], common: [] },
};

/**
 * Professional semantic icons (lucide-react, ISC licence) for products whose official marks are not in the
 * open Simple Icons collection (Microsoft, Workday, Keka, greytHR, Tally, SAS, REDCap, Medidata, Ahrefs) and for
 * generic technologies (SQL). The tile always shows the full product name, and the CMS technology library
 * lists them as "semantic icon, official artwork pending" so management can upload the approved logo.
 */
export type SemanticIcon = 'sheet' | 'chart' | 'meeting' | 'erp' | 'timeline' | 'cloud' | 'code' | 'people' | 'payroll' | 'search' | 'ledger' | 'stats' | 'form' | 'trial' | 'database';
export const SEMANTIC_ICON: Record<string, SemanticIcon> = {
  excel: 'sheet', powerbi: 'chart', teams: 'meeting', dynamics: 'erp', msproject: 'timeline', azure: 'cloud', vscode: 'code',
  workday: 'people', keka: 'payroll', greythr: 'payroll', ahrefs: 'search', tally: 'ledger', sas: 'stats', redcap: 'form',
  medidata: 'trial', sql: 'database',
  screamingfrog: 'search', woorank: 'search', ubersuggest: 'search', spyfu: 'search', seoquake: 'search', seoptimer: 'search', gtmetrix: 'stats',
  matplotlib: 'chart', seaborn: 'chart', naukri: 'people', foundit: 'people', darwinbox: 'payroll', copilot: 'code',
};

/** Tool ids whose official artwork still has to be supplied (for the management checklist). */
export const LOGOS_PENDING = Object.values(SOFTWARE).filter((t) => !t.logo).map((t) => t.name);
