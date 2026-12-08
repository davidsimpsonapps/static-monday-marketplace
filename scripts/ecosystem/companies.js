#!/usr/bin/env node
// Maintain the ecosystem company layer: which partner and vendor listings
// belong to the same business, and which businesses belong to the same group.
//
//   node scripts/ecosystem/companies.js sync
//       Add every partner and vendor listing not yet in a company, each as a
//       company of its own. On the first run, listings already linked in
//       vendor-details.json / partner-details.json start out merged.
//   node scripts/ecosystem/companies.js propose
//       Score possible matches between companies and write ecosystem/review.md,
//       with a ready-to-run command for each decision.
//   node scripts/ecosystem/companies.js merge <ref> <ref>... [--name "Name"] [--note "why"]
//       Same business (including regional listings of one business).
//   node scripts/ecosystem/companies.js group <groupId> <ref>... [--name "Group"] [--listed] [--source <url>] [--note "why"]
//       Separate businesses in the same corporate group.
//   node scripts/ecosystem/companies.js reject <ref> <ref> [--note "why"]
//       Different businesses; never propose this pair again.
//   node scripts/ecosystem/companies.js confirm <ref> [--note "why"]
//       Mark a company's current membership as reviewed.
//   node scripts/ecosystem/companies.js split <ref>
//       Move one listing out into a company of its own.
//   node scripts/ecosystem/companies.js enterprise <ref> yes|no|auto [--reason "why"]
//       Override the enterprise / technology company test.
//   node scripts/ecosystem/companies.js rename <ref> --name "Name"
//       Change a company's display name (its id stays the same).
//   node scripts/ecosystem/companies.js show <ref>
//   node scripts/ecosystem/companies.js batch <file>
//       Run one decision per line (e.g. "merge v:1 v:2 --note \"…\"", without
//       the "node …companies.js" prefix; # starts a comment). All or nothing:
//       nothing is saved if any line fails.
//
// <ref> is v:<vendorId>, p:<partner slug or UUID>, or a company id.
const fs = require("fs");
const CD = require("../company-details/lib");
const E = require("./lib");

const today = () => new Date().toISOString().slice(0, 10);

// Vendor-only businesses with at least this many installs are listed in
// review.md for an enterprise decision by hand.
const ENTERPRISE_CHECK_INSTALLS = 5000;

// Hosting platforms whose registrable domain is shared by unrelated sites:
// compare the full host instead.
const SHARED_HOSTS = [
  "vercel.app", "netlify.app", "github.io", "wixsite.com", "webflow.io", "notion.site",
  "herokuapp.com", "carrd.co", "framer.website", "framer.ai", "monday.com", "google.com",
  "linktr.ee", "wordpress.com", "squarespace.com", "myshopify.com", "azurewebsites.net",
  "pages.dev", "web.app", "firebaseapp.com", "bubbleapps.io", "softr.app", "glide.page",
  "atlassian.net", "zendesk.com", "freshdesk.com", "onmicrosoft.com", "helpscoutdocs.com",
];
// Placeholder or platform-owner sites that say nothing about who a listing is.
const IGNORED_SITES = new Set(["example.com", "monday.com", "google.com", "localhost", "github.com", "linkedin.com"]);
const FREEMAIL = new Set([
  "gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "live.com", "yahoo.com",
  "icloud.com", "me.com", "proton.me", "protonmail.com", "aol.com", "gmx.com", "gmx.de",
  "mail.com", "yandex.com", "zoho.com", "monday.com", "example.com",
]);

function siteKey(url) {
  if (!url) return null;
  const host = CD.hostOf(url.includes("://") ? url.trim() : `https://${url.trim()}`);
  if (!host) return null;
  const domain = CD.domainOf(host);
  if (IGNORED_SITES.has(domain)) return null;
  const key = SHARED_HOSTS.includes(domain) ? host : domain;
  return IGNORED_SITES.has(key) ? null : key;
}

function emailDomain(email) {
  if (!email || !email.includes("@")) return null;
  const domain = email.split("@")[1].trim().toLowerCase();
  if (FREEMAIL.has(domain)) return null;
  const registrable = CD.domainOf(domain);
  const key = SHARED_HOSTS.includes(registrable) ? domain : registrable;
  return IGNORED_SITES.has(key) ? null : key;
}

// ---------------------------------------------------------------- sources

async function loadSources() {
  const [vendorApi, partnerApi] = await Promise.all([CD.fetchJSON(CD.VENDORS_API), CD.fetchJSON(CD.PARTNERS_API)]);
  const blocked = CD.blockedVendorIds();
  const vendorDetails = CD.readJSON(CD.VENDOR_DETAILS);
  const partnerDetails = CD.readJSON(CD.PARTNER_DETAILS);
  // Same universe as the site's vendor pages and the ecosystem figures: a
  // vendor account with no installs (a spare account, or one whose apps were
  // never published) has no page and isn't counted, even if researched.
  const vendorFeed = vendorApi.marketplace_developers.filter((v) => !blocked.has(v.id) && v.installs);
  const partnerFeed = partnerApi.partners;
  const sources = { vendorFeed, partnerFeed, vendorDetails, partnerDetails };
  return { ...sources, idx: E.indexSources(sources) };
}

// ---------------------------------------------------------------- refs

function resolveRef(ref, data, src) {
  const company = data.companies.find((c) => c.id === ref);
  if (company) return { company };
  const m = ref.match(/^([pv]):(.+)$/);
  if (!m) throw new Error(`unknown reference ${ref}: use v:<vendorId>, p:<slug or UUID> or a company id`);
  if (m[1] === "v") {
    const id = Number(m[2]);
    const owner = data.companies.find((c) => c.vendorIds.includes(id));
    if (!owner) throw new Error(`vendor ${id} is not in any company (run sync)`);
    return { company: owner, kind: "v", id };
  }
  const partner =
    src.partnerFeed.find((p) => p.id === m[2] || p.slug === m[2] || p.legacySlug === m[2]) ||
    src.partnerDetails.find((p) => p.id === m[2] || p.slug === m[2]);
  const id = partner ? partner.id : m[2];
  const owner = data.companies.find((c) => c.partnerIds.includes(id));
  if (!owner) throw new Error(`partner ${m[2]} is not in any company (run sync)`);
  return { company: owner, kind: "p", id };
}

function listingLabel(kind, id, src) {
  if (kind === "v") {
    const f = src.idx.vendorFeed.get(id);
    const d = src.idx.vendorDetails.get(id);
    return `v:${id} ${f?.name || d?.name || "?"}`;
  }
  const f = src.idx.partnerFeed.get(id);
  const d = src.idx.partnerDetails.get(id);
  return `p:${f?.slug || d?.slug || id} ${f?.name || d?.name || "?"}`;
}

function primaryName(partnerIds, vendorIds, src) {
  for (const id of partnerIds) {
    const name = src.idx.partnerFeed.get(id)?.name || src.idx.partnerDetails.get(id)?.name;
    if (name) return name;
  }
  const vendors = vendorIds
    .map((id) => src.idx.vendorFeed.get(id) || src.idx.vendorDetails.get(id))
    .filter(Boolean)
    .sort((a, b) => (b.installs || 0) - (a.installs || 0));
  return vendors[0]?.name || "Unknown";
}

function uniqueId(base, taken) {
  let id = E.slugify(base);
  let n = 2;
  while (taken.has(id)) id = `${E.slugify(base)}-${n++}`;
  taken.add(id);
  return id;
}

function newCompany(partnerIds, vendorIds, src, taken, evidence = []) {
  const name = primaryName(partnerIds, vendorIds, src);
  return {
    id: uniqueId(name, taken),
    name,
    partnerIds,
    vendorIds,
    groupId: null,
    matchEvidence: evidence,
    reviewedAt: null,
  };
}

function sortCompanies(companies) {
  companies.sort((a, b) => a.id.localeCompare(b.id));
  return companies;
}

function save(data) {
  E.writeJSON(E.FILES.companies, sortCompanies(data.companies));
  E.writeJSON(E.FILES.groups, data.groups.sort((a, b) => a.id.localeCompare(b.id)));
  E.writeJSON(E.FILES.rejected, data.rejected);
}

// ---------------------------------------------------------------- sync

function sync(data, src) {
  const taken = new Set(data.companies.map((c) => c.id));
  const inCompany = new Set(data.companies.flatMap(E.refsOf));
  const seeding = data.companies.length === 0;
  let added = 0;

  if (seeding) {
    // Union-find over the confirmed links in the details files.
    const live = new Set([...src.partnerFeed.map((p) => E.partnerRef(p.id)), ...src.vendorFeed.map((v) => E.vendorRef(v.id))]);
    const parent = new Map();
    const find = (x) => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x))), parent.get(x)));
    const union = (a, b) => parent.set(find(a), find(b));
    for (const ref of live) parent.set(ref, ref);
    for (const v of src.vendorDetails)
      for (const pid of v.partnerIds || [])
        if (parent.has(E.vendorRef(v.vendorId)) && parent.has(E.partnerRef(pid))) union(E.vendorRef(v.vendorId), E.partnerRef(pid));
    const clusters = new Map();
    for (const ref of parent.keys()) {
      const root = find(ref);
      if (!clusters.has(root)) clusters.set(root, []);
      clusters.get(root).push(ref);
    }
    for (const refs of clusters.values()) {
      if (refs.length < 2) continue;
      const partnerIds = refs.filter((r) => r.startsWith("p:")).map((r) => r.slice(2));
      const vendorIds = refs.filter((r) => r.startsWith("v:")).map((r) => Number(r.slice(2)));
      data.companies.push(newCompany(partnerIds, vendorIds, src, taken, ["linked in vendor-details.json / partner-details.json"]));
      refs.forEach((r) => inCompany.add(r));
      added++;
    }
  }

  for (const p of src.partnerFeed) {
    if (inCompany.has(E.partnerRef(p.id))) continue;
    data.companies.push(newCompany([p.id], [], src, taken));
    inCompany.add(E.partnerRef(p.id));
    added++;
  }
  for (const v of src.vendorFeed) {
    if (inCompany.has(E.vendorRef(v.id))) continue;
    data.companies.push(newCompany([], [v.id], src, taken));
    inCompany.add(E.vendorRef(v.id));
    added++;
  }

  const live = new Set([...src.partnerFeed.map((p) => E.partnerRef(p.id)), ...src.vendorFeed.map((v) => E.vendorRef(v.id))]);
  const gone = [...inCompany].filter((r) => !live.has(r));
  console.log(`${added} companies added${seeding ? " (first run: seeded from existing links)" : ""}; ${data.companies.length} in total`);
  if (gone.length) console.log(`${gone.length} listings are no longer in the live feeds (kept): ${gone.join(", ")}`);
}

// ---------------------------------------------------------------- propose

function listingKeys(kind, id, src) {
  const feed = kind === "p" ? src.idx.partnerFeed.get(id) : src.idx.vendorFeed.get(id);
  const details = kind === "p" ? src.idx.partnerDetails.get(id) : src.idx.vendorDetails.get(id);
  const brand = new Set(
    [feed?.name, kind === "p" ? feed?.salesforceName : null, details?.name].map(CD.normName).filter((n) => n.length > 3),
  );
  const legal = new Set(
    [details?.legalName, ...(details?.registrations || []).map((r) => r.name)].map(CD.normName).filter((n) => n.length > 3),
  );
  const sites = new Set(
    [
      kind === "p" ? feed?.websiteUrl : feed?.website,
      details?.url,
      ...(details?.sources || []).filter((s) => s.type === "website").map((s) => s.url),
    ]
      .map(siteKey)
      .filter(Boolean),
  );
  const emails = new Set([feed?.email, details?.email].map(emailDomain).filter(Boolean));
  const contacts = new Set(
    [details?.contactName, ...(details?.alternativeContacts || []).map((c) => c.contactName)]
      .filter((n) => n && n.length > 5)
      .map((n) => n.toLowerCase().replace(/\s+/g, " ").trim()),
  );
  const regs = new Set(
    (details?.registrations || [])
      .filter((r) => r.id)
      .map((r) => `${E.registrationCountry(r) || "?"}:${String(r.id).replace(/[^0-9a-z]/gi, "").toUpperCase()}`),
  );
  return { kind, id, label: listingLabel(kind, id, src), brand, legal, sites, emails, contacts, regs, details };
}

const overlap = (a, b) => [...a].filter((x) => b.has(x));

function scorePair(a, b) {
  const why = [];
  let score = 0;
  const add = (points, reason) => {
    score += points;
    why.push(reason);
  };
  const regs = overlap(a.regs, b.regs);
  if (regs.length) add(10, `same registration ${regs[0]}`);
  const sites = overlap(a.sites, b.sites);
  if (sites.length) add(6, `same website ${sites[0]}`);
  const legal = overlap(a.legal, b.legal);
  if (legal.length) add(6, "same legal name");
  const emails = overlap(a.emails, b.emails);
  if (emails.length && !sites.includes(emails[0])) add(4, `same email domain ${emails[0]}`);
  const contacts = overlap(a.contacts, b.contacts);
  if (contacts.length) add(4, `same contact ${contacts[0]}`);
  const brand = overlap(a.brand, b.brand);
  if (brand.length) add(3, "same brand name");
  else if ([...a.brand].some((n) => [...b.brand].some((m) => n.length > 4 && m.length > 4 && (n.includes(m) || m.includes(n)))))
    add(1, "similar brand name");
  return { score, why };
}

function describeListing(k, src) {
  const d = k.details;
  const bits = [];
  if (k.kind === "p") {
    const f = src.idx.partnerFeed.get(k.id);
    if (f) bits.push(`${f.tier} partner, ${f.countryCode || "no country"}`);
  } else {
    const f = src.idx.vendorFeed.get(k.id);
    if (f) bits.push(`vendor, ${f.installs || 0} installs`);
  }
  if (d?.legalName) bits.push(`legal name "${d.legalName}"`);
  const reg = (d?.registrations || []).find(E.isLive);
  if (reg) bits.push(`${reg.register} ${reg.id}`);
  if (d?.address?.countryCode) bits.push(`address in ${d.address.countryCode}`);
  if (k.sites.size) bits.push([...k.sites].join(", "));
  return `\`${k.label.split(" ")[0]}\` **${k.label.split(" ").slice(1).join(" ")}** (${bits.join("; ")})`;
}

const cmd = (...args) => `node scripts/ecosystem/companies.js ${args.join(" ")}`;
const shortRef = (k) => k.label.split(" ")[0];

function propose(data, src) {
  const keysByCompany = new Map(
    data.companies.map((c) => [
      c.id,
      [...c.partnerIds.map((id) => listingKeys("p", id, src)), ...c.vendorIds.map((id) => listingKeys("v", id, src))],
    ]),
  );
  // A rejected pair of listings means their companies are different
  // businesses, so no pair of listings across those two companies is proposed.
  const companyOfRef = new Map(data.companies.flatMap((c) => E.refsOf(c).map((r) => [r, c.id])));
  const rejected = new Set(
    data.rejected
      .map((r) => [companyOfRef.get(r.a), companyOfRef.get(r.b)])
      .filter(([a, b]) => a && b)
      .map((pair) => pair.sort().join("|")),
  );

  // 1. Candidate merges between different companies.
  const candidates = [];
  const companies = data.companies;
  for (let i = 0; i < companies.length; i++) {
    for (let j = i + 1; j < companies.length; j++) {
      const a = companies[i];
      const b = companies[j];
      if (a.groupId && a.groupId === b.groupId) continue;
      if (rejected.has([a.id, b.id].sort().join("|"))) continue;
      let best = null;
      for (const ka of keysByCompany.get(a.id))
        for (const kb of keysByCompany.get(b.id)) {
          const s = scorePair(ka, kb);
          if (s.score >= 4 && (!best || s.score > best.score)) best = { ...s, ka, kb };
        }
      if (best) candidates.push({ a, b, ...best });
    }
  }
  candidates.sort((x, y) => y.score - x.score || x.a.name.localeCompare(y.a.name));

  // 2. Companies with several listings whose membership hasn't been reviewed.
  const unreviewed = data.companies.filter((c) => c.partnerIds.length + c.vendorIds.length > 1 && !c.reviewedAt);

  const lines = [
    "# Company matching review",
    "",
    `Generated ${today()} by \`node scripts/ecosystem/companies.js propose\`. Don't edit: run the commands, then re-run propose.`,
    "",
    "For each item choose **one**:",
    "",
    "- **merge**: the same business. This includes regional listings and regional subsidiaries trading under one brand, even with different company numbers.",
    "- **group**: distinct businesses or brands under common ownership (for example a consultancy and the app company it owns).",
    "- **reject**: different businesses.",
    "",
    `## Possible matches (${candidates.length})`,
    "",
  ];
  candidates.forEach((c, i) => {
    const group = E.slugify(c.a.name);
    lines.push(
      `### ${i + 1}. ${c.a.name} / ${c.b.name} (score ${c.score})`,
      "",
      `Evidence: ${c.why.join(", ")}.`,
      "",
      ...keysByCompany.get(c.a.id).map((k) => `- ${describeListing(k, src)}`),
      ...keysByCompany.get(c.b.id).map((k) => `- ${describeListing(k, src)}`),
      "",
      "```sh",
      cmd("merge", shortRef(c.ka), shortRef(c.kb), `--note "${c.why.join(", ")}"`),
      cmd("group", group, shortRef(c.ka), shortRef(c.kb), `--name "${c.a.name.replace(/"/g, "")}"`),
      cmd("reject", shortRef(c.ka), shortRef(c.kb)),
      "```",
      "",
    );
  });

  lines.push(`## Existing links to confirm (${unreviewed.length})`, "");
  lines.push(
    "These companies were merged from the links already in the details files. Confirm them, or split out any listing that is a distinct business (then group it).",
    "",
  );
  unreviewed.forEach((c) => {
    const keys = keysByCompany.get(c.id);
    const regIds = new Set(keys.flatMap((k) => [...k.regs]));
    const legalNames = new Set(keys.map((k) => CD.normName(k.details?.legalName)).filter(Boolean));
    const warn =
      regIds.size > 1 || legalNames.size > 1
        ? " ⚠️ several legal entities: confirm if one business, split and group if distinct brands"
        : "";
    lines.push(`### ${c.name}${warn}`, "", ...keys.map((k) => `- ${describeListing(k, src)}`), "", "```sh", cmd("confirm", c.id));
    keys.forEach((k) => lines.push(cmd("split", shortRef(k))));
    lines.push("```", "");
  });

  // 3. Vendor-only businesses can't be tested for enterprise size (vendors
  // report no headcount), so list the larger ones for a decision by hand.
  const groupsById = groupSizes(data, src);
  const enterpriseCheck = data.companies
    .filter((c) => !c.partnerIds.length && typeof c.enterprise !== "boolean")
    .map((c) => E.derive(c, src.idx, groupsById))
    .filter((d) => d.classification !== "enterprise" && d.installs >= ENTERPRISE_CHECK_INSTALLS)
    .sort((a, b) => b.installs - a.installs);
  lines.push(
    `## Vendor-only businesses to check for enterprise status (${enterpriseCheck.length})`,
    "",
    `Vendors with ${ENTERPRISE_CHECK_INSTALLS}+ installs and no partner listing. Mark a business as enterprise if it is a larger technology company`,
    "(roughly 200+ employees, or part of a listed group), or as not enterprise to drop it from this list.",
    "",
  );
  enterpriseCheck.forEach((d) => {
    const v = d.vendors[0];
    const site = src.idx.vendorFeed.get(v.id)?.website || "";
    lines.push(
      `- **${d.name}** (${d.installs} installs${d.legalName ? `; ${d.legalName}` : ""}${site ? `; ${site}` : ""})`,
      "  ```sh",
      `  ${cmd("enterprise", d.id, "yes", '--reason "…"')}`,
      `  ${cmd("enterprise", d.id, "no")}`,
      "  ```",
    );
  });
  lines.push("");

  fs.mkdirSync(E.DIR, { recursive: true });
  fs.writeFileSync(E.FILES.review, `${lines.join("\n")}\n`);
  console.log(
    `${candidates.length} possible matches, ${unreviewed.length} existing links to confirm and ` +
      `${enterpriseCheck.length} vendors to check for enterprise status: see ecosystem/review.md`,
  );
}

// ---------------------------------------------------------------- decisions

function option(args, name) {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return undefined;
  const value = args[i + 1];
  args.splice(i, value === undefined || value.startsWith("--") ? 1 : 2);
  return value === undefined || value.startsWith("--") ? true : value;
}

function merge(data, src, refs, { name, note }) {
  if (refs.length < 2) throw new Error("merge needs at least two references");
  const targets = [...new Set(refs.map((r) => resolveRef(r, data, src).company))];
  const [into, ...rest] = targets;
  if (!rest.length) return console.log(`already one company: ${into.id}`);
  const groups = new Set(targets.map((c) => c.groupId).filter(Boolean));
  if (groups.size > 1) throw new Error(`those companies are in different groups: ${[...groups].join(", ")}`);
  for (const c of rest) {
    into.partnerIds.push(...c.partnerIds);
    into.vendorIds.push(...c.vendorIds);
    into.matchEvidence.push(...c.matchEvidence);
    if (typeof c.enterprise === "boolean" && typeof into.enterprise !== "boolean") into.enterprise = c.enterprise;
    data.companies.splice(data.companies.indexOf(c), 1);
  }
  into.groupId = into.groupId || [...groups][0] || null;
  if (name) into.name = name;
  into.matchEvidence.push(`${today()} merged: ${note || "reviewed by hand"}`);
  into.reviewedAt = today();
  console.log(`merged into ${into.id}: ${E.refsOf(into).join(", ")}`);
}

function group(data, src, [groupId, ...refs], { name, listed, source, note }) {
  if (!groupId || !refs.length) throw new Error("usage: group <groupId> <ref>...");
  const id = E.slugify(groupId);
  let g = data.groups.find((x) => x.id === id);
  if (!g) {
    g = { id, name: name || groupId, listed: false, sources: [], notes: null };
    data.groups.push(g);
  }
  if (name) g.name = name;
  if (listed) g.listed = true;
  if (typeof source === "string") g.sources = [...new Set([...g.sources, source])];
  if (note) g.notes = g.notes ? `${g.notes} ${note}` : note;
  for (const ref of refs) {
    const { company } = resolveRef(ref, data, src);
    company.groupId = id;
    company.reviewedAt = today();
  }
  console.log(`group ${id}: ${data.companies.filter((c) => c.groupId === id).map((c) => c.id).join(", ")}`);
}

function reject(data, src, [a, b], { note }) {
  if (!a || !b) throw new Error("usage: reject <ref> <ref>");
  const norm = (ref) => {
    const r = resolveRef(ref, data, src);
    if (!r.kind) throw new Error("reject takes listing references (v:… or p:…), not company ids");
    return `${r.kind}:${r.id}`;
  };
  const pair = [norm(a), norm(b)].sort();
  if (!data.rejected.some((r) => r.a === pair[0] && r.b === pair[1]))
    data.rejected.push({ a: pair[0], b: pair[1], note: note || null, date: today() });
  console.log(`rejected ${pair.join(" / ")}`);
}

function confirm(data, src, [ref], { note }) {
  const { company } = resolveRef(ref, data, src);
  company.reviewedAt = today();
  if (note) company.matchEvidence.push(`${today()} confirmed: ${note}`);
  console.log(`confirmed ${company.id}`);
}

function split(data, src, [ref]) {
  const r = resolveRef(ref, data, src);
  if (!r.kind) throw new Error("split takes a listing reference (v:… or p:…)");
  const c = r.company;
  if (c.partnerIds.length + c.vendorIds.length < 2) return console.log(`${ref} is already on its own`);
  if (r.kind === "p") c.partnerIds = c.partnerIds.filter((id) => id !== r.id);
  else c.vendorIds = c.vendorIds.filter((id) => id !== r.id);
  const taken = new Set(data.companies.map((x) => x.id));
  const fresh = newCompany(r.kind === "p" ? [r.id] : [], r.kind === "v" ? [r.id] : [], src, taken, [`${today()} split from ${c.id}`]);
  fresh.reviewedAt = today();
  data.companies.push(fresh);
  c.reviewedAt = today();
  console.log(`split ${ref} out of ${c.id} into ${fresh.id}`);
}

function enterprise(data, src, [ref, value], { reason }) {
  const { company } = resolveRef(ref, data, src);
  if (value === "auto") {
    delete company.enterprise;
    delete company.enterpriseReason;
  } else if (value === "yes" || value === "no") {
    company.enterprise = value === "yes";
    company.enterpriseReason = reason || null;
  } else throw new Error("usage: enterprise <ref> yes|no|auto [--reason …]");
  console.log(`${company.id}: enterprise ${value}`);
}

function rename(data, src, [ref], { name }) {
  if (!ref || typeof name !== "string" || !name.trim()) throw new Error('usage: rename <ref> --name "Name"');
  const { company } = resolveRef(ref, data, src);
  const before = company.name;
  company.name = name.trim();
  console.log(`${company.id}: renamed "${before}" to "${company.name}"`);
}

function show(data, src, [ref]) {
  const { company } = resolveRef(ref, data, src);
  const groupsById = groupSizes(data, src);
  console.log(JSON.stringify({ stored: company, derived: E.derive(company, src.idx, groupsById) }, null, 2));
}

function groupSizes(data, src) {
  return E.groupIndex(data.companies, data.groups, src.idx);
}

// ---------------------------------------------------------------- main

const COMMANDS = { sync, propose, merge, group, reject, confirm, split, enterprise, rename, show };
const DECISIONS = ["merge", "group", "reject", "confirm", "split", "enterprise", "rename"];

function parseOptions(args) {
  return {
    name: option(args, "name"),
    note: option(args, "note"),
    listed: option(args, "listed"),
    source: option(args, "source"),
    reason: option(args, "reason"),
  };
}

// Split a line into words, honouring "double" and 'single' quotes.
function tokenize(line) {
  const words = [];
  const re = /"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(line))) words.push(m[1] !== undefined ? m[1].replace(/\\(.)/g, "$1") : m[2] !== undefined ? m[2] : m[3]);
  return words;
}

function batch(data, src, [file]) {
  if (!file) throw new Error("usage: batch <file>");
  const lines = fs.readFileSync(file, "utf-8").split("\n");
  lines.forEach((raw, i) => {
    const line = raw.replace(/^\s*node scripts\/ecosystem\/companies\.js\s+/, "").trim();
    if (!line || line.startsWith("#")) return;
    const [command, ...args] = tokenize(line);
    if (!DECISIONS.includes(command)) throw new Error(`${file}:${i + 1}: batch only runs ${DECISIONS.join(", ")}`);
    try {
      COMMANDS[command](data, src, args, parseOptions(args));
    } catch (error) {
      throw new Error(`${file}:${i + 1}: ${error.message} (nothing saved)`);
    }
  });
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const opts = parseOptions(args);
  const commands = { ...COMMANDS, batch };
  if (!commands[command]) {
    console.log(fs.readFileSync(__filename, "utf-8").split("\n").slice(1, 33).join("\n").replace(/^\/\/ ?/gm, ""));
    process.exit(command ? 1 : 0);
  }
  const src = await loadSources();
  const data = E.load();
  if (command !== "sync" && !data.companies.length) throw new Error("no companies yet: run sync first");
  commands[command](data, src, args, opts);
  if (command !== "propose" && command !== "show") save(data);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
