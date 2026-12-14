# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: portals.spec.ts >> signed-in areas >> student reaches the dashboard and is kept out of admin
- Location: tests\e2e\portals.spec.ts:5:3

# Error details

```
Test timeout of 45000ms exceeded.
```

```
Error: locator.fill: Test timeout of 45000ms exceeded.
Call log:
  - waiting for getByLabel('Email address')

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - link "Skip to main content" [ref=e3] [cursor=pointer]:
      - /url: "#main"
    - generic [ref=e5]:
      - paragraph [ref=e6]: Practical training since 2007 · Classroom training in Pune and live online
      - generic [ref=e7]:
        - link "+91 9921004643" [ref=e8] [cursor=pointer]:
          - /url: tel:+919921004643
        - link "Student login" [ref=e11] [cursor=pointer]:
          - /url: ""
    - generic [ref=e12]:
      - link "HR Remedy India Education — home" [ref=e13] [cursor=pointer]:
        - /url: /
        - generic [ref=e14]: Education
      - navigation "Main" [ref=e15]:
        - button "Practical Training" [ref=e17]
        - link "Upcoming Batches" [ref=e20] [cursor=pointer]:
          - /url: /upcoming-batches
        - link "Student Tools" [ref=e21] [cursor=pointer]:
          - /url: /free-student-tools
        - link "Success Stories" [ref=e22] [cursor=pointer]:
          - /url: /student-success-stories
        - link "Blog" [ref=e23] [cursor=pointer]:
          - /url: /blog
        - link "About" [ref=e24] [cursor=pointer]:
          - /url: /about
      - generic [ref=e25]:
        - button "Search practical training" [ref=e26]
        - link "Talk to a Counsellor" [ref=e30] [cursor=pointer]:
          - /url: /counselling
  - main [ref=e31]:
    - generic [ref=e33]:
      - heading "Sign in" [level=1] [ref=e34]
      - paragraph [ref=e35]: Access your student portal, classes and certificates.
      - generic [ref=e36]:
        - status
        - generic [ref=e37]:
          - generic [ref=e38]: Email *
          - textbox "Email" [required] [ref=e39]
        - generic [ref=e40]:
          - generic [ref=e41]: Password *
          - textbox "Password" [required] [ref=e42]
        - button "Sign in" [ref=e43]
        - paragraph [ref=e44]:
          - link "Forgot password?" [ref=e45] [cursor=pointer]:
            - /url: /forgot-password
          - link "Create an account" [ref=e46] [cursor=pointer]:
            - /url: /register
  - contentinfo [ref=e47]:
    - generic [ref=e48]:
      - generic [ref=e49]:
        - link "HR Remedy India Education — home" [ref=e50] [cursor=pointer]:
          - /url: /
        - paragraph [ref=e51]: HR Remedy India Education offers practical training in human resources, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship — 19+ years of practical learning since 2007.
        - list [ref=e52]:
          - listitem [ref=e53]:
            - link "+91 9921004643" [ref=e54] [cursor=pointer]:
              - /url: tel:+919921004643
          - listitem [ref=e57]:
            - link "WhatsApp the training desk (opens in new tab)" [ref=e58] [cursor=pointer]:
              - /url: https://wa.me/919921004643?text=Hello%2C%20I%20would%20like%20to%20know%20about%20practical%20training%20at%20HR%20Remedy%20India.
              - text: WhatsApp the training desk
              - generic [ref=e61]: (opens in new tab)
          - listitem [ref=e62]:
            - link "training@hrremedyindia.com" [ref=e63] [cursor=pointer]:
              - /url: mailto:training@hrremedyindia.com
          - listitem [ref=e67]:
            - generic [ref=e71]: 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045
      - generic [ref=e72]:
        - navigation "Practical training" [ref=e73]:
          - paragraph [ref=e74]: Practical training
          - list [ref=e75]:
            - listitem [ref=e76]:
              - link "Human resources" [ref=e77] [cursor=pointer]:
                - /url: /training/hr
            - listitem [ref=e78]:
              - link "Digital marketing" [ref=e79] [cursor=pointer]:
                - /url: /training/digital-marketing
            - listitem [ref=e80]:
              - link "Clinical research" [ref=e81] [cursor=pointer]:
                - /url: /training/clinical-research
            - listitem [ref=e82]:
              - link "Pharmaceutical" [ref=e83] [cursor=pointer]:
                - /url: /training/pharmaceutical
            - listitem [ref=e84]:
              - link "Data science" [ref=e85] [cursor=pointer]:
                - /url: /training/data-science
            - listitem [ref=e86]:
              - link "Entrepreneurship" [ref=e87] [cursor=pointer]:
                - /url: /training/entrepreneurship
        - navigation "Learn your way" [ref=e88]:
          - paragraph [ref=e89]: Learn your way
          - list [ref=e90]:
            - listitem [ref=e91]:
              - link "Online training" [ref=e92] [cursor=pointer]:
                - /url: /online-training
            - listitem [ref=e93]:
              - link "Classroom training in Pune" [ref=e94] [cursor=pointer]:
                - /url: /classroom-training
            - listitem [ref=e95]:
              - link "Upcoming batches" [ref=e96] [cursor=pointer]:
                - /url: /upcoming-batches
            - listitem [ref=e97]:
              - link "Compare programmes" [ref=e98] [cursor=pointer]:
                - /url: /compare
            - listitem [ref=e99]:
              - link "Free student tools" [ref=e100] [cursor=pointer]:
                - /url: /free-student-tools
        - navigation "HR Remedy India" [ref=e101]:
          - paragraph [ref=e102]: HR Remedy India
          - list [ref=e103]:
            - listitem [ref=e104]:
              - link "About us" [ref=e105] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e106]:
              - link "Industry connections" [ref=e107] [cursor=pointer]:
                - /url: /industry-connections
            - listitem [ref=e108]:
              - link "Student success stories" [ref=e109] [cursor=pointer]:
                - /url: /student-success-stories
            - listitem [ref=e110]:
              - link "Blog and career guides" [ref=e111] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e112]:
              - link "FAQ" [ref=e113] [cursor=pointer]:
                - /url: /faq
            - listitem [ref=e114]:
              - link "Verify a certificate" [ref=e115] [cursor=pointer]:
                - /url: /verify-certificate
        - navigation "Help" [ref=e116]:
          - paragraph [ref=e117]: Help
          - list [ref=e118]:
            - listitem [ref=e119]:
              - link "Contact us" [ref=e120] [cursor=pointer]:
                - /url: /contact
            - listitem [ref=e121]:
              - link "Talk to a counsellor" [ref=e122] [cursor=pointer]:
                - /url: /counselling
            - listitem [ref=e123]:
              - link "Student login" [ref=e124] [cursor=pointer]:
                - /url: ""
            - listitem [ref=e125]:
              - link "Privacy policy" [ref=e126] [cursor=pointer]:
                - /url: /privacy-policy
            - listitem [ref=e127]:
              - link "Terms" [ref=e128] [cursor=pointer]:
                - /url: /terms
            - listitem [ref=e129]:
              - link "Refund policy" [ref=e130] [cursor=pointer]:
                - /url: /refund-policy
    - generic [ref=e132]:
      - paragraph [ref=e133]: © 2026 HR Remedy India. All rights reserved.
      - paragraph [ref=e134]:
        - text: "Main website:"
        - link "hrremedyindia.com" [ref=e135] [cursor=pointer]:
          - /url: https://www.hrremedyindia.com/
  - alert [ref=e136]
```

# Test source

```ts
  1  | import { existsSync, readFileSync } from 'node:fs';
  2  | import path from 'node:path';
  3  | import { expect, type Page } from '@playwright/test';
  4  | 
  5  | /** Local demo accounts written by `npm run db:seed` (never committed; never printed). */
  6  | export function devAccount(role: 'admin' | 'student' | 'counsellor' | 'trainer' | 'editor' | 'finance') {
  7  |   const file = path.resolve(__dirname, '../../.data/dev-credentials.txt');
  8  |   if (!existsSync(file)) return null;
  9  |   const line = readFileSync(file, 'utf8')
  10 |     .split(/\r?\n/)
  11 |     .find((l) => l.startsWith(`${role}@`));
  12 |   if (!line) return null;
  13 |   const [email, password] = line.trim().split(/\s+/);
  14 |   return { email, password };
  15 | }
  16 | 
  17 | export async function signIn(page: Page, role: Parameters<typeof devAccount>[0]) {
  18 |   const acc = devAccount(role);
  19 |   if (!acc) return false;
  20 |   await page.goto('/login');
> 21 |   await page.getByLabel('Email address').fill(acc.email);
     |                                          ^ Error: locator.fill: Test timeout of 45000ms exceeded.
  22 |   await page.getByLabel('Password', { exact: true }).fill(acc.password);
  23 |   await page.getByRole('button', { name: 'Sign in' }).click();
  24 |   await expect(page).not.toHaveURL(/\/login/);
  25 |   return true;
  26 | }
  27 | 
```