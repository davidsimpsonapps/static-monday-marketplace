# Company matching review

Generated 2026-12-07 by `node scripts/ecosystem/companies.js propose`. Don't edit: run the commands, then re-run propose.

For each item choose **one**:

- **merge**: the same business. This includes regional listings and regional subsidiaries trading under one brand, even with different company numbers.
- **group**: distinct businesses or brands under common ownership (for example a consultancy and the app company it owns).
- **reject**: different businesses.

## Possible matches (0)

## Existing links to confirm (0)

These companies were merged from the links already in the details files. Confirm them, or split out any listing that is a distinct business (then group it).

## Vendor-only businesses to check for enterprise status (5)

Vendors with 5000+ installs and no partner listing. Mark a business as enterprise if it is a larger technology company
(roughly 200+ employees, or part of a listed group), or as not enterprise to drop it from this list.

- **Avisi Apps** (11265 installs; Avisi Apps B.V.; https://apps.avisi.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise avisi-apps yes --reason "…"
  node scripts/ecosystem/companies.js enterprise avisi-apps no
  ```
- **DevSamurai** (10544 installs; DevSamurai Inc.; https://www.devsamurai.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise devsamurai yes --reason "…"
  node scripts/ecosystem/companies.js enterprise devsamurai no
  ```
- **Stiltsoft Europe OÜ** (7625 installs; Stiltsoft Europe OÜ; https://stiltsoft.com/monday-partner/)
  ```sh
  node scripts/ecosystem/companies.js enterprise stiltsoft-europe-ou yes --reason "…"
  node scripts/ecosystem/companies.js enterprise stiltsoft-europe-ou no
  ```
- **Railsware Products Studio** (6483 installs; RAILSWARE PRODUCTS STUDIO LLC; https://titanapps.io/)
  ```sh
  node scripts/ecosystem/companies.js enterprise titanapps yes --reason "…"
  node scripts/ecosystem/companies.js enterprise titanapps no
  ```
- **Beautiful.ai** (5250 installs; BEAUTIFUL SLIDES, INC.; http://www.beautiful.ai)
  ```sh
  node scripts/ecosystem/companies.js enterprise beautiful-ai yes --reason "…"
  node scripts/ecosystem/companies.js enterprise beautiful-ai no
  ```

