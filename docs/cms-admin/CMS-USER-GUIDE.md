# Website editing guide (for the office team)

Everything below happens in the browser. Nothing you do here can break the website's code. Every change waits as a **draft** until you press **Publish**, and every published version can be brought back.

## Log in
1. Go to `https://www.hrremedy-india.com/admin/login`.
2. Enter your email and password, then the 6-digit code from your authenticator app.
3. The left menu shows only what your role allows. Owners see everything. Editors cannot change staff or settings.

## Change homepage text or buttons
1. Menu → **CMS**, then click **Home**.
2. On the left, click a section, for example "Hero: practical training illustration".
3. Change the text on the right. The preview in the middle updates.
4. Press **Save draft**. Your change is not live yet.
5. Press **Preview** to see the whole page as visitors will.
6. Press **Publish**, add a short note (e.g. "New hero heading"), and confirm. The site updates within a minute.

## Change the hero image
1. Menu → **Media library** → **Upload**. Choose the image (WebP or JPG, wide, under 5 MB) and write the alt text: one sentence saying what the picture shows.
2. An owner approves the upload.
3. Menu → **CMS** → **Home** → the hero section → **Hero illustration** → choose the new image.
4. Save draft, preview, publish.

## Replace other images or videos
- **Images on a page:** CMS → the page → the section → the image field → choose from the Media library.
- **Student videos:** **Stories, FAQs & more** → **Student videos & stories** → add or edit. Paste the YouTube video ID (the part after `v=`).

## Add a training programme
1. Menu → **Training** → choose the area → **New programme**.
2. Fill in:
   - the name (e.g. "Payroll Practical Training");
   - the summary, what you will learn, modules, tools, eligibility, duration and learning modes;
   - the SEO title and description.
3. Save draft, preview, publish. It then appears on the area page, in the menu, in the sitemap and in the enquiry form.

## Update a statistic (for example "65 organisations listed as clients")
1. Menu → **CMS** → **Claims & statistics** (or Stories, FAQs & more → Claims & statistics).
2. Open the claim, e.g. **Client organisations**.
3. Choose what you want to change:
   - **Wording only:** change the label, suffix or supporting text. The number stays automatic.
   - **The number itself:** set **Value source** to `manual`, enter the figure, describe the evidence, set **Verification status** to `verified`, and fill in the date and reviewer. Publishing is blocked until all of that is filled in.
4. Publish. The homepage, About and Placements pages all update together.
5. To undo, open **Published versions** and roll back.

## Technology library
1. Menu → **CMS** → **Technology library** → **Add, edit or reorder tools**.
2. Open a tool to change its name, description or skills. To use a logo, upload the approved file to the **Media library** first, then choose it and write the alt text. Without a logo the tool shows an icon and its name.
3. To archive a tool, untick **Show on the website**. To remove it for good, delete it from the list.
4. To choose where a tool appears, open **Tools for each training area or programme** and enter the tool's short id. Use a training area, or the last part of a programme's address (for example `generalist`) to show tools on that programme page.
5. Save draft, preview, publish.

Upload only logos you are allowed to use.

## Phone, email and address
Menu → **CMS** → **Contact details**. One change updates the header, footer, contact page, programme pages and the details Google reads. It does not change who receives enquiry emails: that address is fixed on the server for safety.

## Text that appears on several pages
Menu → **CMS** → **Shared areas**. The notice in a section tells you when its content is shared, with a link to the right editor. Read the list of affected pages before you publish.

## Edit a guide page, for example /payroll-course
1. Menu → **All pages**. The list **Guides and pages with built-in text** is at the end of the screen.
2. Press **Edit**. The form opens with the text that visitors see now.
3. Change the introduction, sections, questions or related pages. Use the arrows to move a section and the bin to remove it.
4. Press **Create draft**, then **Preview draft**. A content manager or an owner publishes it.
5. After that the page is in the list **Landing pages & new pages**. **Unpublish** brings the built-in text back.

The page heading, the title and the address stay as approved, whatever is typed in those fields.

## Edit extra sections and links on a course or training area
Open the course (**All programmes**) or the area (**Categories**). The form shows the extra sections, questions and links that the website adds, under **More sections**, the questions and **Related guides**. After you publish, the page shows exactly what is in the form. Anything you remove stays removed. To undo it, restore an older version.

## Social media links
Menu → **CMS** → **Social accounts** (the footer template) → **Social media accounts**. Edit the name and URL, change the order, or untick **Show on the website**. Both Facebook accounts are separate rows. Only `https://` links to the named network are shown.

## Enquiries and failed emails
1. Menu → **Enquiry inbox**. Each enquiry shows its reference and the status of both emails (staff and learner).
2. **sent** means EmailJS accepted it. **failed** means it was retried and gave up. **uncertain** means the send timed out.
3. For **uncertain**, first check the training inbox. If the email is not there, an owner presses **Send again**.

## SEO titles and descriptions
- **For one page:** CMS → the page → **Search appearance (SEO)** (title under 60 characters, description under 160).
- **For a programme:** Training → the programme → SEO fields.
- **To redirect an old URL:** **SEO & redirects**.

## Restore earlier content
Open the page or entry → **Published versions** → **Roll back to version N**. This publishes that older version again and keeps the newer one in history.
