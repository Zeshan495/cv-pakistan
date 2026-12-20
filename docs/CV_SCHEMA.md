# CV data model (contract shared by app, templates and data)

```js
cv = {
  meta: { template: 'executive', accent: '#0F766E', font: 'Inter', photo: true,
          sectionOrder: ['summary','experience','education','skills','projects',
                         'certifications','languages','awards','hobbies','references'] },
  personal: {
    fullName, title, email, phone, whatsapp, city, province, address,
    linkedin, github, website, photo /* dataURL or '' */,
    // optional Pakistan-style personal details, each shown only if non-empty
    fatherName, dob /* YYYY-MM-DD */, cnic /* 12345-1234567-1 */, gender,
    maritalStatus, nationality, domicile, drivingLicense, passport
  },
  summary: '',
  experience:     [{ id, role, company, city, start /* YYYY-MM */, end /* YYYY-MM | '' */, current, bullets: [''] }],
  education:      [{ id, degree, field, institution, city, start /* YYYY */, end, gradeType /* CGPA|Percentage|Division|Grade */, grade }],
  skills:         [{ id, name, level /* 1-5 */ }],
  languages:      [{ id, name, level /* Native|Fluent|Professional|Intermediate|Basic */ }],
  certifications: [{ id, name, issuer, year }],
  projects:       [{ id, name, link, description }],
  awards:         [{ id, title, year, description }],
  hobbies:        [''],
  references:     [{ id, name, designation, organization, phone, email }],
  referencesOnRequest: true
}
```

## Template module contract (`src/templates/<id>.js`)

```js
import { esc, dateRange, contactItems, personalDetails, sectionTitle, ordered, hasSection, gradeText, initials } from './helpers.js';
export default {
  id: 'executive', name: 'Executive', category: 'Corporate',
  description: 'One line', ats: false, supportsPhoto: true, defaultAccent: '#0F766E',
  render(cv, { accent, font }) { return `<style>.t-executive{...}</style><div class="cv t-executive">...</div>`; }
};
```

* Output is one HTML string: a `<style>` block whose rules are all scoped under
  `.t-<id>`, then the root `<div class="cv t-<id>">`.
* The page is A4: width 210mm, min-height 297mm, white background, box-sizing border-box.
  Content may flow onto more pages; use `break-inside: avoid` on entries.
* Use `accent` (hex) and `font` (CSS family name; Google font is loaded by the app) as given.
* Respect `cv.meta.sectionOrder` through `ordered(cv)` and skip empty sections via `hasSection`.
* No external images or scripts. Escape all user text with `esc()`.
