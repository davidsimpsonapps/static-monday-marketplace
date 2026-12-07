# Company matching review

Generated 2026-12-07 by `node scripts/ecosystem/companies.js propose`. Don't edit: run the commands, then re-run propose.

For each item choose **one**:

- **merge**: the same business. This includes regional listings and regional subsidiaries trading under one brand, even with different company numbers.
- **group**: distinct businesses or brands under common ownership (for example a consultancy and the app company it owns).
- **reject**: different businesses.

## Possible matches (2)

### 1. Capable / Resolution GmbH (score 4)

Evidence: same contact christian reichert.

- `v:100000063` **Capable** (vendor, 158 installs; legal name "Capable Works Limited"; Companies House 14563835; address in GB; gocapable.com)
- `v:10000163` **Resolution GmbH** (vendor, 952 installs; legal name "resolution Reichert Network Solutions GmbH"; Unternehmensregister (German company register) HRB 30588 (Amtsgericht Zweibrücken); address in DE; resolution.de)

```sh
node scripts/ecosystem/companies.js merge v:100000063 v:10000163 --note "same contact christian reichert"
node scripts/ecosystem/companies.js group capable v:100000063 v:10000163 --name "Capable"
node scripts/ecosystem/companies.js reject v:100000063 v:10000163
```

### 2. demicon / Noliam AG (score 4)

Evidence: same contact dmitry rasin.

- `p:demicon` **demicon** (GOLD partner, DE; legal name "demicon GmbH"; Unternehmensregister (German company register) HRB 725118 (Amtsgericht Stuttgart); address in DE; demicon.com)
- `v:40` **tmnxt** (vendor, 3622 installs; legal name "DEMICON GmbH"; Unternehmensregister (German company register) HRB 725118 (Amtsgericht Stuttgart); address in DE; tmnxt.com)
- `p:noliam-ag` **Noliam AG** (SILVER partner, DE; legal name "Noliam AG"; address in DE; noliam.com)

```sh
node scripts/ecosystem/companies.js merge v:40 p:noliam-ag --note "same contact dmitry rasin"
node scripts/ecosystem/companies.js group demicon v:40 p:noliam-ag --name "demicon"
node scripts/ecosystem/companies.js reject v:40 p:noliam-ag
```

## Existing links to confirm (0)

These companies were merged from the links already in the details files. Confirm them, or split out any listing that is a distinct business (then group it).

## Vendor-only businesses to check for enterprise status (45)

Vendors with 5000+ installs and no partner listing. Mark a business as enterprise if it is a larger technology company
(roughly 200+ employees, or part of a listed group), or as not enterprise to drop it from this list.

- **Collabsoft** (118674 installs; Software Defined Everything B.V.; https://collabsoft.net/)
  ```sh
  node scripts/ecosystem/companies.js enterprise collabsoft yes --reason "…"
  node scripts/ecosystem/companies.js enterprise collabsoft no
  ```
- **Fantasy Media LTD** (67823 installs; Fantasy Media LTD; https://www.fantasymedia.io/)
  ```sh
  node scripts/ecosystem/companies.js enterprise fantasy-media-ltd yes --reason "…"
  node scripts/ecosystem/companies.js enterprise fantasy-media-ltd no
  ```
- **Serandibsoft** (50474 installs; Serandibsoft; https://www.dreamteam.website)
  ```sh
  node scripts/ecosystem/companies.js enterprise serandibsoft yes --reason "…"
  node scripts/ecosystem/companies.js enterprise serandibsoft no
  ```
- **Presago** (47789 installs; Presago S.R.L.; https://www.presago.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise presago yes --reason "…"
  node scripts/ecosystem/companies.js enterprise presago no
  ```
- **Spot-nik** (44173 installs; Spot-nik Ltd.; https://www.spot-nik.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise spot-nik yes --reason "…"
  node scripts/ecosystem/companies.js enterprise spot-nik no
  ```
- **Jetpack Apps** (42620 installs; Jetpack Apps; https://jetpackapps.co/)
  ```sh
  node scripts/ecosystem/companies.js enterprise jetpack-apps yes --reason "…"
  node scripts/ecosystem/companies.js enterprise jetpack-apps no
  ```
- **DocuGen, Inc.** (35076 installs; DOCUGEN, INC.; https://docugen.io/)
  ```sh
  node scripts/ecosystem/companies.js enterprise docugen-inc yes --reason "…"
  node scripts/ecosystem/companies.js enterprise docugen-inc no
  ```
- **Myndbend** (23567 installs; BILLOW MYNDBEND INC; https://support.myndbend.com/hc/en-us/categories/4410495232660)
  ```sh
  node scripts/ecosystem/companies.js enterprise myndbend yes --reason "…"
  node scripts/ecosystem/companies.js enterprise myndbend no
  ```
- **ADF TECH** (23417 installs; ADF TECH LTD; https://adftech.net/monday/)
  ```sh
  node scripts/ecosystem/companies.js enterprise adf-tech yes --reason "…"
  node scripts/ecosystem/companies.js enterprise adf-tech no
  ```
- **Baruzo Tech** (21612 installs; BARUZOTECH PRIVATE LIMITED; https://www.baruzotech.com/products/monday-com)
  ```sh
  node scripts/ecosystem/companies.js enterprise baruzo-tech yes --reason "…"
  node scripts/ecosystem/companies.js enterprise baruzo-tech no
  ```
- **Pioneera** (21494 installs; ALAYOF DIGITAL LTD; https://sameitem.pioneera.io/en/)
  ```sh
  node scripts/ecosystem/companies.js enterprise pioneera yes --reason "…"
  node scripts/ecosystem/companies.js enterprise pioneera no
  ```
- **Excellent Team** (19916 installs; Excellent Team; https://excellent-team.nl/forums)
  ```sh
  node scripts/ecosystem/companies.js enterprise excellent-team yes --reason "…"
  node scripts/ecosystem/companies.js enterprise excellent-team no
  ```
- **Tomorrow's Tools** (15703 installs; Tomorrows Tools LLC; https://tomorrows-tools.com)
  ```sh
  node scripts/ecosystem/companies.js enterprise tomorrow-s-tools yes --reason "…"
  node scripts/ecosystem/companies.js enterprise tomorrow-s-tools no
  ```
- **Screenful** (15173 installs; Screenful Oy; https://screenful.com/monday/reports-for-monday)
  ```sh
  node scripts/ecosystem/companies.js enterprise screenful yes --reason "…"
  node scripts/ecosystem/companies.js enterprise screenful no
  ```
- **Tower Apps Ltd** (14329 installs; TOWER APPS LTD; https://www.towerapps.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise tower-apps-ltd yes --reason "…"
  node scripts/ecosystem/companies.js enterprise tower-apps-ltd no
  ```
- **AppFox** (14321 installs; AUTOMATION CONSULTANTS LIMITED; https://www.appfox.io/products/approvals-monday-com/?utm_source=developer.wesbite+&utm_medium=developer.website&utm_campaign=approvals.monday&utm_term=product.listing&utm_content=approvals.product.page)
  ```sh
  node scripts/ecosystem/companies.js enterprise appfox yes --reason "…"
  node scripts/ecosystem/companies.js enterprise appfox no
  ```
- **Super Workday** (13785 installs; https://superworkday.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise super-workday yes --reason "…"
  node scripts/ecosystem/companies.js enterprise super-workday no
  ```
- **SpicyTab** (13320 installs; SpicyTab; https://www.spicytab.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise spicytab yes --reason "…"
  node scripts/ecosystem/companies.js enterprise spicytab no
  ```
- **Avisi Apps** (11265 installs; Avisi Apps B.V.; https://apps.avisi.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise avisi-apps yes --reason "…"
  node scripts/ecosystem/companies.js enterprise avisi-apps no
  ```
- **Easyapps** (10963 installs; Easyapps; https://www.easyappshq.com/monday)
  ```sh
  node scripts/ecosystem/companies.js enterprise easyapps yes --reason "…"
  node scripts/ecosystem/companies.js enterprise easyapps no
  ```
- **PickApps** (10611 installs; PickApps; https://www.pickapps-solutions.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise pickapps yes --reason "…"
  node scripts/ecosystem/companies.js enterprise pickapps no
  ```
- **DevSamurai** (10544 installs; DevSamurai Inc.; https://www.devsamurai.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise devsamurai yes --reason "…"
  node scripts/ecosystem/companies.js enterprise devsamurai no
  ```
- **Kolaai** (10319 installs; Kolaai; https://kolaai.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise kolaai yes --reason "…"
  node scripts/ecosystem/companies.js enterprise kolaai no
  ```
- **Keem Apps** (9952 installs; KeemApps; https://www.notifyapp.dev/mon_chat_home)
  ```sh
  node scripts/ecosystem/companies.js enterprise keem-apps yes --reason "…"
  node scripts/ecosystem/companies.js enterprise keem-apps no
  ```
- **Ulgebra** (8954 installs; ULGEBRAZ TECHNOLOGIES PRIVATE LIMITED; https://apps.ulgebra.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise ulgebra yes --reason "…"
  node scripts/ecosystem/companies.js enterprise ulgebra no
  ```
- **ThoughtFlow Technologies, Inc** (8705 installs; ThoughtFlow Technologies, Inc.; http://www.thoughtflow.io)
  ```sh
  node scripts/ecosystem/companies.js enterprise thoughtflow-technologies-inc yes --reason "…"
  node scripts/ecosystem/companies.js enterprise thoughtflow-technologies-inc no
  ```
- **Appvibe** (8499 installs; Appvibe; https://appvibe.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise appvibe yes --reason "…"
  node scripts/ecosystem/companies.js enterprise appvibe no
  ```
- **LeanyLabs OÜ** (8423 installs; LeanyLabs OÜ; https://leanylabs.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise leanylabs-ou yes --reason "…"
  node scripts/ecosystem/companies.js enterprise leanylabs-ou no
  ```
- **Move Work Forward** (8319 installs; MOVE WORK FORWARD PTE. LTD.; https://www.moveworkforward.com)
  ```sh
  node scripts/ecosystem/companies.js enterprise move-work-forward yes --reason "…"
  node scripts/ecosystem/companies.js enterprise move-work-forward no
  ```
- **Barefoot Australia Pty Ltd** (8238 installs; BAREFOOT AUSTRALIA PTY LTD)
  ```sh
  node scripts/ecosystem/companies.js enterprise barefoot-australia-pty-ltd yes --reason "…"
  node scripts/ecosystem/companies.js enterprise barefoot-australia-pty-ltd no
  ```
- **Okapya Software Solutions** (7690 installs; Okapya Software Solutions Inc.; https://okapya.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise okapya-software-solutions yes --reason "…"
  node scripts/ecosystem/companies.js enterprise okapya-software-solutions no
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
- **Quickley Inc** (6462 installs; QUICKLEY INC; https://quickley.com )
  ```sh
  node scripts/ecosystem/companies.js enterprise quickley-inc yes --reason "…"
  node scripts/ecosystem/companies.js enterprise quickley-inc no
  ```
- **ElasticDay** (6436 installs; ElasticDay; https://elasticday.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise elasticday yes --reason "…"
  node scripts/ecosystem/companies.js enterprise elasticday no
  ```
- **DataNexify** (6016 installs; DataNexify; https://datanexify.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise datanexify yes --reason "…"
  node scripts/ecosystem/companies.js enterprise datanexify no
  ```
- **Plugin Genie LLC** (5877 installs; Plugin Genie LLC; https://plugingenie.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise plugin-genie-llc yes --reason "…"
  node scripts/ecosystem/companies.js enterprise plugin-genie-llc no
  ```
- **HLS s.r.o.** (5654 installs; HLS s.r.o.; https://eledo.online/?utm_source=monday.com&utm_medium=marketplace)
  ```sh
  node scripts/ecosystem/companies.js enterprise hls-s-r-o yes --reason "…"
  node scripts/ecosystem/companies.js enterprise hls-s-r-o no
  ```
- **RAYATT Australia Pty. Ltd.** (5537 installs; RAYATT AUSTRALIA PTY. LTD.; https://rayatt.com/)
  ```sh
  node scripts/ecosystem/companies.js enterprise rayatt-australia-pty-ltd yes --reason "…"
  node scripts/ecosystem/companies.js enterprise rayatt-australia-pty-ltd no
  ```
- **Binatica** (5439 installs; Binatica; https://www.binatica.com)
  ```sh
  node scripts/ecosystem/companies.js enterprise binatica yes --reason "…"
  node scripts/ecosystem/companies.js enterprise binatica no
  ```
- **appSolution** (5339 installs; appSolution; https://appsolution.vercel.app/)
  ```sh
  node scripts/ecosystem/companies.js enterprise appsolution yes --reason "…"
  node scripts/ecosystem/companies.js enterprise appsolution no
  ```
- **appstronauts** (5295 installs; APPSTRONAUTS IT SOLUTIONS PRIVATE LIMITED; https://appstronauts.shop)
  ```sh
  node scripts/ecosystem/companies.js enterprise appstronauts yes --reason "…"
  node scripts/ecosystem/companies.js enterprise appstronauts no
  ```
- **Beautiful.ai** (5250 installs; BEAUTIFUL SLIDES, INC.; http://www.beautiful.ai)
  ```sh
  node scripts/ecosystem/companies.js enterprise beautiful-ai yes --reason "…"
  node scripts/ecosystem/companies.js enterprise beautiful-ai no
  ```
- **Pangolin Labs LTD** (5244 installs; Pangolin Labs LTD; https://www.op.today/)
  ```sh
  node scripts/ecosystem/companies.js enterprise pangolin-labs-ltd yes --reason "…"
  node scripts/ecosystem/companies.js enterprise pangolin-labs-ltd no
  ```
- **Get Report LLC** (5192 installs; GET REPORT LLC; https://getreport.ai/monday/)
  ```sh
  node scripts/ecosystem/companies.js enterprise get-report-llc yes --reason "…"
  node scripts/ecosystem/companies.js enterprise get-report-llc no
  ```

