// Shared code for the ecosystem company layer (ecosystem/*.json).
//
// A "listing" is one monday.com partner profile or one marketplace vendor
// account. Companies store partner UUIDs (slugs can change) and vendor ids;
// the CLI also accepts "p:<slug>" and "v:<vendorId>" references.
//
// A "company" is one operating business. It may have several legal entities,
// such as regional subsidiaries trading under one brand (Fruition APAC, US and
// UK are one company). A "group" is distinct businesses or brands under common
// ownership (The Adaptavist Group and Upscale).
//
// companies.json only records membership and hand-made decisions. Everything
// else (classification, countries, registration status) is derived at build
// time from the live feeds and the two details files, so it can't go stale.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const DIR = path.join(ROOT, "ecosystem");
const FILES = {
  companies: path.join(DIR, "companies.json"),
  groups: path.join(DIR, "groups.json"),
  rejected: path.join(DIR, "rejected-matches.json"),
  review: path.join(DIR, "review.md"),
};

// A self-declared partner companySize at or above this flags a business as an
// enterprise / technology company. Enterprise is a flag on top of the business
// type, not a type of its own, so the types always add up to the total.
const ENTERPRISE_MIN_EMPLOYEES = 200;

const CLASSES = {
  "partner-only": "Partner only",
  developer: "Marketplace developer",
  "partner-and-developer": "Partner and developer",
};

// Same test as the company verification stats: a registration whose status
// says it is no longer live.
const DEAD = /dissolved|inactive|deleted|struck|withdrawn|forfeit|revoked|terminated|liquidat|closed|removed|ceased|cancel/i;

// Register name (as recorded in the details files) -> country code, for the
// registers searched directly. OpenCorporates records are resolved from
// their jurisdiction instead.
const REGISTER_COUNTRIES = [
  [/^ABN Lookup/, "AU"],
  [/^Zefix/, "CH"],
  [/^Israeli Registrar/, "IL"],
  [/^Companies House/, "GB"],
  [/^Annuaire des Entreprises/, "FR"],
  [/^KvK/, "NL"],
  [/Secretary of State/, "US"],
  [/^MCA/, "IN"],
  [/^KBO/, "BE"],
  [/^Unternehmensregister/, "DE"],
  [/^KRS/, "PL"],
  [/^PRH/, "FI"],
  [/^ARES/, "CZ"],
  [/^Receita Federal/, "BR"],
  [/^SECP/, "PK"],
  [/^Estonian/, "EE"],
  [/^Uzņēmumu/, "LV"],
  [/^RPO|^ORSR/, "SK"],
  [/^Brønnøysund/, "NO"],
  [/^ACRA/, "SG"],
  [/^CVR/, "DK"],
];

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const COUNTRY_BY_NAME = (() => {
  const map = new Map();
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (const a of letters)
    for (const b of letters) {
      const code = a + b;
      try {
        const name = regionNames.of(code);
        if (name && name !== code) map.set(name.toLowerCase(), code);
      } catch {
        /* not a region */
      }
    }
  map.set("hong kong", "HK");
  return map;
})();

function registrationCountry(reg) {
  const jurisdiction = reg.jurisdiction || "";
  const us = jurisdiction.match(/\((US)\)$/);
  if (us) return "US";
  for (const [pattern, code] of REGISTER_COUNTRIES) if (pattern.test(reg.register || "")) return code;
  return COUNTRY_BY_NAME.get(jurisdiction.toLowerCase()) || null;
}

function isLive(reg) {
  return !DEAD.test(reg.status || "");
}

function readJSON(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch (error) {
    if (fallback !== undefined && error.code === "ENOENT") return fallback;
    throw error;
  }
}

function writeJSON(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

function load() {
  return {
    companies: readJSON(FILES.companies, []),
    groups: readJSON(FILES.groups, []),
    rejected: readJSON(FILES.rejected, []),
  };
}

function slugify(text) {
  return (
    (text || "")
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "company"
  );
}

const vendorRef = (id) => `v:${id}`;
const partnerRef = (id) => `p:${id}`;

function refsOf(company) {
  return [...company.partnerIds.map(partnerRef), ...company.vendorIds.map(vendorRef)];
}

// Index everything a derivation needs, keyed for quick lookup.
function indexSources({ vendorFeed = [], partnerFeed = [], vendorDetails = [], partnerDetails = [] }) {
  return {
    vendorFeed: new Map(vendorFeed.map((v) => [v.id, v])),
    partnerFeed: new Map(partnerFeed.map((p) => [p.id, p])),
    vendorDetails: new Map(vendorDetails.map((v) => [v.vendorId, v])),
    partnerDetails: new Map(partnerDetails.map((p) => [p.id, p])),
  };
}

const TIER_ORDER = ["PLATINUM", "GOLD", "SILVER", "BRONZE", "AUTHORIZED"];
const tierRank = (tier) => {
  const i = TIER_ORDER.indexOf((tier || "").toUpperCase());
  return i === -1 ? TIER_ORDER.length : i;
};

// Largest self-reported headcount among a company's partner listings
// (vendors don't report one), or null.
function companyEmployees(company, idx) {
  const sizes = company.partnerIds.map((id) => Number(idx.partnerFeed.get(id)?.companySize) || 0);
  return Math.max(0, ...sizes) || null;
}

// group id -> { ...group, size, employees }: the number of companies in the
// group, and the sum of their reported headcounts (null if none reported).
function groupIndex(companies, groups, idx) {
  return new Map(
    groups.map((g) => {
      const members = companies.filter((c) => c.groupId === g.id);
      const employees = members.reduce((s, c) => s + (companyEmployees(c, idx) || 0), 0) || null;
      return [g.id, { ...g, size: members.length, employees }];
    }),
  );
}

// Work out a company's class, countries and registration status from its
// listings. `groupsById` comes from groupIndex().
function derive(company, idx, groupsById) {
  const partners = company.partnerIds.map((id) => ({
    id,
    feed: idx.partnerFeed.get(id) || null,
    details: idx.partnerDetails.get(id) || null,
  }));
  const vendors = company.vendorIds.map((id) => ({
    id,
    feed: idx.vendorFeed.get(id) || null,
    details: idx.vendorDetails.get(id) || null,
  }));
  partners.sort((a, b) => tierRank(a.feed?.tier || a.details?.tier) - tierRank(b.feed?.tier || b.details?.tier));
  vendors.sort((a, b) => (b.feed?.installs || 0) - (a.feed?.installs || 0));

  const hasPartner = partners.length > 0;
  const hasVendor = vendors.length > 0;
  const installs = vendors.reduce((s, v) => s + (v.feed?.installs || 0), 0);
  const bestTier = hasPartner ? (partners[0].feed?.tier || partners[0].details?.tier || "").toUpperCase() : null;
  const employees = companyEmployees(company, idx);
  const group = company.groupId ? groupsById.get(company.groupId) : null;

  // ---- classification
  const enterpriseReasons = [];
  // Belonging to a group only counts when the group itself is large: being a
  // small consultancy with a product spin-off doesn't make a business enterprise.
  if (group?.listed) enterpriseReasons.push(`part of ${group.name}, a publicly listed group`);
  else if (group && group.employees >= ENTERPRISE_MIN_EMPLOYEES && !(employees >= ENTERPRISE_MIN_EMPLOYEES))
    enterpriseReasons.push(`part of ${group.name}, a group with ${group.employees} employees across its monday.com partner profiles`);
  if (employees && employees >= ENTERPRISE_MIN_EMPLOYEES)
    enterpriseReasons.push(`${employees} employees on its monday.com partner profile`);
  let enterprise = enterpriseReasons.length > 0;
  if (typeof company.enterprise === "boolean") {
    enterprise = company.enterprise;
    enterpriseReasons.splice(0, enterpriseReasons.length, `set by hand${company.enterpriseReason ? `: ${company.enterpriseReason}` : ""}`);
  }
  const baseClass = hasPartner && hasVendor ? "partner-and-developer" : hasPartner ? "partner-only" : "developer";
  const classification = baseClass;

  // ---- registrations, across every researched listing
  const detailEntries = [...partners.map((p) => p.details), ...vendors.map((v) => v.details)].filter(Boolean);
  const registrations = detailEntries.flatMap((d) => d.registrations || []);
  // The primary listing's own entity (highest partner tier, else the vendor
  // with most installs) is the company's main legal entity; other listings
  // are only used if it has none.
  const bestOf = (regs) => {
    const live = regs.filter(isLive);
    return (
      live.find((r) => r.kind !== "foreign" && !/^OpenCorporates/.test(r.register)) ||
      live.find((r) => r.kind !== "foreign") ||
      live[0] ||
      null
    );
  };
  const preferred = detailEntries.map((d) => bestOf(d.registrations || [])).find(Boolean) || null;
  const legalEntities = new Set(
    registrations
      .filter(isLive)
      .filter((r) => r.kind !== "foreign")
      .map((r) => `${registrationCountry(r)}:${r.id}`),
  ).size;
  // Countries with a live domestic entity, and anything registered to trade
  // outside its home state or country.
  const entityCountries = [
    ...new Set(
      registrations
        .filter(isLive)
        .filter((r) => r.kind !== "foreign")
        .map(registrationCountry)
        .filter(Boolean),
    ),
  ];
  const foreignRegistrations = registrations.filter(isLive).filter((r) => r.kind === "foreign").length;
  let registrationStatus = "not-researched";
  if (preferred) registrationStatus = "registered";
  else if (detailEntries.some((d) => d.registrationsCheckedAt)) registrationStatus = "no-match";
  else if (detailEntries.length) registrationStatus = "not-checked";

  // ---- countries
  const declared = partners.find((p) => p.feed?.countryCode)?.feed.countryCode || null;
  const registered = preferred ? registrationCountry(preferred) : null;
  const addressed = detailEntries.find((d) => d.address?.countryCode);
  const operational = addressed ? addressed.address.countryCode : null;
  // The country shown on this site's vendor page (from the vendor's details
  // address), taking the vendor account with the most installs.
  const vendorAddressed = [...vendors]
    .sort((a, b) => (b.feed?.installs || 0) - (a.feed?.installs || 0))
    .find((v) => v.details?.address?.countryCode);
  const vendorProfile = vendorAddressed ? vendorAddressed.details.address.countryCode : null;
  const locationFlags = [...new Set(detailEntries.map((d) => d.locationFlag).filter(Boolean))];

  return {
    id: company.id,
    name: company.name,
    groupId: company.groupId || null,
    groupName: group?.name || null,
    partners: partners.map((p) => ({ id: p.id, slug: p.feed?.slug || p.details?.slug || null, name: p.feed?.name || p.details?.name || p.id, tier: p.feed?.tier || p.details?.tier || null })),
    vendors: vendors.map((v) => ({ id: v.id, name: v.feed?.name || v.details?.name || String(v.id), installs: v.feed?.installs || 0 })),
    listings: partners.length + vendors.length,
    // Listings with a country of their own, for the partner and vendor
    // profile views, which count listings rather than businesses.
    listingCountries: {
      declared: { total: partners.length, known: partners.filter((p) => p.feed?.countryCode).length },
      vendorProfile: { total: vendors.length, known: vendors.filter((v) => v.details?.address?.countryCode).length },
    },
    hasPartner,
    hasVendor,
    bestTier,
    employees,
    installs,
    classification,
    classificationLabel: CLASSES[classification],
    baseClass,
    enterprise,
    enterpriseReasons: enterprise ? enterpriseReasons : [],
    legalName: preferred?.name || detailEntries.find((d) => d.legalName)?.legalName || null,
    registrationStatus,
    legalEntities,
    entityCountries,
    foreignRegistrations,
    registration: preferred
      ? {
          register: preferred.register,
          id: preferred.id,
          status: preferred.status,
          url: preferred.url || null,
          companyType: preferred.companyType || null,
          usState: /\(US\)$/.test(preferred.jurisdiction || "") ? preferred.jurisdiction.replace(/\s*\(US\)$/, "") : null,
          registeredAgent: Boolean(preferred.registeredAgent),
        }
      : null,
    countries: { declared, vendorProfile, registered, operational },
    locationFlags,
    researched: detailEntries.length > 0,
    reviewedAt: company.reviewedAt || null,
  };
}

module.exports = {
  ROOT,
  DIR,
  FILES,
  CLASSES,
  ENTERPRISE_MIN_EMPLOYEES,
  readJSON,
  writeJSON,
  load,
  slugify,
  vendorRef,
  partnerRef,
  refsOf,
  indexSources,
  companyEmployees,
  groupIndex,
  derive,
  registrationCountry,
  isLive,
};
