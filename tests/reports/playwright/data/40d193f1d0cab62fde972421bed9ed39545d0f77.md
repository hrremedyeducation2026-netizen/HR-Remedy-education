# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tools.spec.ts >> free student tools (keyboard) >> readiness assessment radios show a visible focus ring and results take focus
- Location: tests\e2e\tools.spec.ts:4:3

# Error details

```
Test timeout of 45000ms exceeded.
```

```
Error: locator.focus: Test timeout of 45000ms exceeded.
Call log:
  - waiting for getByRole('radio').first()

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
          - /url: /login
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
    - generic [ref=e34]:
      - paragraph [ref=e35]: "404"
      - heading "We could not find that page" [level=1] [ref=e36]
      - paragraph [ref=e37]: It may have moved. Try practical training, or search for what you need.
      - generic [ref=e38]:
        - link "Browse practical training" [ref=e39] [cursor=pointer]:
          - /url: /training
        - link "Search" [ref=e40] [cursor=pointer]:
          - /url: /search
      - paragraph [ref=e41]:
        - link "Contact the training desk" [ref=e42] [cursor=pointer]:
          - /url: /contact
  - contentinfo [ref=e43]:
    - generic [ref=e44]:
      - generic [ref=e45]:
        - link "HR Remedy India Education — home" [ref=e46] [cursor=pointer]:
          - /url: /
        - paragraph [ref=e47]: HR Remedy India Education offers practical training in human resources, digital marketing, clinical research, pharmaceuticals, data science and entrepreneurship — 19+ years of practical learning since 2007.
        - list [ref=e48]:
          - listitem [ref=e49]:
            - link "+91 9921004643" [ref=e50] [cursor=pointer]:
              - /url: tel:+919921004643
          - listitem [ref=e53]:
            - link "WhatsApp the training desk (opens in new tab)" [ref=e54] [cursor=pointer]:
              - /url: https://wa.me/919921004643?text=Hello%2C%20I%20would%20like%20to%20know%20about%20practical%20training%20at%20HR%20Remedy%20India.
              - text: WhatsApp the training desk
              - generic [ref=e57]: (opens in new tab)
          - listitem [ref=e58]:
            - link "training@hrremedyindia.com" [ref=e59] [cursor=pointer]:
              - /url: mailto:training@hrremedyindia.com
          - listitem [ref=e63]:
            - generic [ref=e67]: 3rd Floor, Unity Commercial, Main Road, Baner, Pune 411045
      - generic [ref=e68]:
        - navigation "Practical training" [ref=e69]:
          - paragraph [ref=e70]: Practical training
          - list [ref=e71]:
            - listitem [ref=e72]:
              - link "Human resources" [ref=e73] [cursor=pointer]:
                - /url: /training/hr
            - listitem [ref=e74]:
              - link "Digital marketing" [ref=e75] [cursor=pointer]:
                - /url: /training/digital-marketing
            - listitem [ref=e76]:
              - link "Clinical research" [ref=e77] [cursor=pointer]:
                - /url: /training/clinical-research
            - listitem [ref=e78]:
              - link "Pharmaceutical" [ref=e79] [cursor=pointer]:
                - /url: /training/pharmaceutical
            - listitem [ref=e80]:
              - link "Data science" [ref=e81] [cursor=pointer]:
                - /url: /training/data-science
            - listitem [ref=e82]:
              - link "Entrepreneurship" [ref=e83] [cursor=pointer]:
                - /url: /training/entrepreneurship
        - navigation "Learn your way" [ref=e84]:
          - paragraph [ref=e85]: Learn your way
          - list [ref=e86]:
            - listitem [ref=e87]:
              - link "Online training" [ref=e88] [cursor=pointer]:
                - /url: /online-training
            - listitem [ref=e89]:
              - link "Classroom training in Pune" [ref=e90] [cursor=pointer]:
                - /url: /classroom-training
            - listitem [ref=e91]:
              - link "Upcoming batches" [ref=e92] [cursor=pointer]:
                - /url: /upcoming-batches
            - listitem [ref=e93]:
              - link "Compare programmes" [ref=e94] [cursor=pointer]:
                - /url: /compare
            - listitem [ref=e95]:
              - link "Free student tools" [ref=e96] [cursor=pointer]:
                - /url: /free-student-tools
        - navigation "HR Remedy India" [ref=e97]:
          - paragraph [ref=e98]: HR Remedy India
          - list [ref=e99]:
            - listitem [ref=e100]:
              - link "About us" [ref=e101] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e102]:
              - link "Industry connections" [ref=e103] [cursor=pointer]:
                - /url: /industry-connections
            - listitem [ref=e104]:
              - link "Student success stories" [ref=e105] [cursor=pointer]:
                - /url: /student-success-stories
            - listitem [ref=e106]:
              - link "Blog and career guides" [ref=e107] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e108]:
              - link "FAQ" [ref=e109] [cursor=pointer]:
                - /url: /faq
            - listitem [ref=e110]:
              - link "Verify a certificate" [ref=e111] [cursor=pointer]:
                - /url: /verify-certificate
        - navigation "Help" [ref=e112]:
          - paragraph [ref=e113]: Help
          - list [ref=e114]:
            - listitem [ref=e115]:
              - link "Contact us" [ref=e116] [cursor=pointer]:
                - /url: /contact
            - listitem [ref=e117]:
              - link "Talk to a counsellor" [ref=e118] [cursor=pointer]:
                - /url: /counselling
            - listitem [ref=e119]:
              - link "Student login" [ref=e120] [cursor=pointer]:
                - /url: /login
            - listitem [ref=e121]:
              - link "Privacy policy" [ref=e122] [cursor=pointer]:
                - /url: /privacy-policy
            - listitem [ref=e123]:
              - link "Terms" [ref=e124] [cursor=pointer]:
                - /url: /terms
            - listitem [ref=e125]:
              - link "Refund policy" [ref=e126] [cursor=pointer]:
                - /url: /refund-policy
    - generic [ref=e128]:
      - paragraph [ref=e129]: © 2026 HR Remedy India. All rights reserved.
      - paragraph [ref=e130]:
        - text: "Main website:"
        - link "hrremedyindia.com" [ref=e131] [cursor=pointer]:
          - /url: https://www.hrremedyindia.com/
  - alert [ref=e132]
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | test.describe('free student tools (keyboard)', () => {
  4  |   test('readiness assessment radios show a visible focus ring and results take focus', async ({ page }) => {
  5  |     await page.goto('/free-student-tools/industry-readiness-assessment');
  6  |     const firstRadio = page.getByRole('radio').first();
> 7  |     await firstRadio.focus();
     |                      ^ Error: locator.focus: Test timeout of 45000ms exceeded.
  8  |     await page.keyboard.press('ArrowRight');
  9  |     const label = page.locator('label:has(input[type=radio]:focus-visible)');
  10 |     await expect(label).toHaveCount(1);
  11 |     const outline = await label.evaluate((el) => getComputedStyle(el).outlineStyle);
  12 |     expect(outline).not.toBe('none');
  13 |     await page.getByRole('button', { name: /see my readiness/i }).click();
  14 |     await expect(page.locator('h2[tabindex="-1"]')).toBeFocused();
  15 |   });
  16 | 
  17 |   test('career path finder can be completed with the keyboard only', async ({ page }) => {
  18 |     await page.goto('/free-student-tools/career-path-finder');
  19 |     for (let i = 0; i < 20; i++) {
  20 |       if (await page.getByRole('heading', { name: /best-fit training areas/i }).isVisible()) break;
  21 |       await page.getByRole('radio').first().focus();
  22 |       await page.keyboard.press('Space');
  23 |       await page.keyboard.press('Enter');
  24 |     }
  25 |     await expect(page.getByRole('heading', { name: /best-fit training areas/i })).toBeFocused();
  26 |   });
  27 | });
  28 | 
```