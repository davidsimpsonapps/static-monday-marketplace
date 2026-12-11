// The monday.com ecosystem as businesses rather than directory listings, for
// /ecosystem/. Membership comes from ecosystem/companies.json (maintained with
// scripts/ecosystem/companies.js); everything else is derived here at build
// time from the live feeds and the details files.
const fs = require("fs");
const path = require("path");
const EleventyFetch = require("@11ty/eleventy-fetch");
const countryjs = require("countryjs");
const E = require("../../scripts/ecosystem/lib");
const { vendorBlockList } = require("./data-filters");

const VENDORS_URL =
  "https://marketplace-ms.monday.com/marketplace_ms/public/marketplace-developers?includeEnrichment=true";
const PARTNERS_URL = "https://monday.com/gotopartners/api/partners?sortOrder=DESC&limit=10000000";
const APPS_URL = "https://cdn.monday.com/public_marketplace_apps";

// Vendors with at least one app, all of them delisted (no categories): the
// same rule as the `isFormerVendor` filter behind the vendors page.
function formerVendorIds(apps) {
  const byVendor = new Map();
  for (const app of apps || []) {
    const list = byVendor.get(app.marketplace_developer_id) || [];
    list.push(app);
    byVendor.set(app.marketplace_developer_id, list);
  }
  return [...byVendor.entries()]
    .filter(([, list]) => list.every((app) => !(app.marketplace_category_ids || []).length))
    .map(([id]) => id);
}

// Map positions for countries countryjs doesn't know.
const EXTRA_LATLNG = { RS: [44, 21], ME: [42.5, 19.3], XK: [42.6, 20.9] };

const TIERS = ["PLATINUM", "GOLD", "SILVER", "BRONZE", "AUTHORIZED"];
const pct = (part, whole) => (whole ? (100 * part) / whole : 0);
const count = (xs, fn) => xs.filter(fn).length;

function readRoot(file) {
  return JSON.parse(fs.readFileSync(path.join(E.ROOT, file), "utf-8"));
}

// For each listing ("p:<id>" / "v:<id>"), the other listings of the same
// business and the other businesses in its group, for the cross-links on
// vendor and partner pages.
function relatedListings(companies) {
  const href = (c) =>
    c.partners.length ? `/partners/${c.partners[0].slug}/` : c.vendors.length ? `/vendors/${c.vendors[0].id}/` : null;
  const byGroup = new Map();
  for (const c of companies) {
    if (!c.groupId) continue;
    if (!byGroup.has(c.groupId)) byGroup.set(c.groupId, []);
    byGroup.get(c.groupId).push(c);
  }
  const related = {};
  for (const c of companies) {
    const members = c.groupId ? byGroup.get(c.groupId) : [];
    const group =
      members.length > 1
        ? {
            name: c.groupName,
            members: members
              .filter((m) => m.id !== c.id)
              .map((m) => ({ name: m.name, href: href(m) }))
              .filter((m) => m.href)
              .sort((a, b) => a.name.localeCompare(b.name)),
          }
        : null;
    const refs = [...c.partners.map((p) => ["p", p.id]), ...c.vendors.map((v) => ["v", v.id])];
    for (const [kind, id] of refs) {
      related[`${kind}:${id}`] = {
        company: c.name,
        partnerIds: c.partners.filter((p) => kind !== "p" || p.id !== id).map((p) => p.id),
        vendorIds: c.vendors.filter((v) => kind !== "v" || v.id !== id).map((v) => v.id),
        group,
      };
    }
  }
  return related;
}

module.exports = async function () {
  try {
    const [vendorData, partnerData, appData] = await Promise.all([
      EleventyFetch(VENDORS_URL, { duration: "1d", type: "json" }),
      EleventyFetch(PARTNERS_URL, { duration: "1d", type: "json" }),
      EleventyFetch(APPS_URL, { duration: "1d", type: "json" }),
    ]);
    const { companies, groups } = E.load();
    if (!companies.length) return null;

    const vendorDetails = readRoot("vendor-details.json");
    const partnerDetails = readRoot("partner-details.json");
    const vendorFeed = vendorData.marketplace_developers.filter((v) => !vendorBlockList.includes(v.id));
    const partnerFeed = partnerData.partners;
    const idx = E.indexSources({ vendorFeed, partnerFeed, vendorDetails, partnerDetails });

    // Former vendors (every app delisted, as on the vendors page) aren't part
    // of the ecosystem being researched: leave them out and only count them.
    const formerVendors = new Set(formerVendorIds(appData.marketplace_apps).filter((id) => !vendorBlockList.includes(id)));

    // Only count listings that are live today: a company whose listings have
    // all gone from both directories drops out.
    const listedVendors = new Set(vendorFeed.filter((v) => v.installs).map((v) => v.id));
    const liveVendors = new Set([...listedVendors].filter((id) => !formerVendors.has(id)));
    const livePartners = new Set(partnerFeed.map((p) => p.id));
    const groupsById = E.groupIndex(companies, groups, idx);

    const deriveWith = (vendorIds) =>
      companies
        .map((c) => ({
          ...c,
          partnerIds: c.partnerIds.filter((id) => livePartners.has(id)),
          vendorIds: c.vendorIds.filter((id) => vendorIds.has(id)),
        }))
        .filter((c) => c.partnerIds.length + c.vendorIds.length > 0)
        .map((c) => E.derive(c, idx, groupsById));
    const derived = deriveWith(liveVendors);
    // Cross-links between a business's listings still include its former
    // vendor accounts, so those pages keep their links.
    const linked = deriveWith(listedVendors);

    const total = derived.length;
    const totalInstalls = derived.reduce((s, c) => s + c.installs, 0);
    const withPartner = derived.filter((c) => c.hasPartner);
    const withVendor = derived.filter((c) => c.hasVendor);
    const both = derived.filter((c) => c.hasPartner && c.hasVendor);

    const installsOfClass = (cs) => cs.reduce((s, c) => s + c.installs, 0);
    const classes = Object.entries(E.CLASSES).map(([key, label]) => {
      const inClass = derived.filter((c) => c.classification === key);
      return {
        key,
        label,
        businesses: inClass.length,
        share: pct(inClass.length, total),
        enterprise: count(inClass, (c) => c.enterprise),
        installs: installsOfClass(inClass),
      };
    });

    // Partner tiers: how many businesses at each (best) tier also publish apps.
    const tiers = TIERS.map((tier) => {
      const atTier = withPartner.filter((c) => c.bestTier === tier);
      const publishing = atTier.filter((c) => c.hasVendor);
      return {
        tier,
        label: tier.charAt(0) + tier.slice(1).toLowerCase(),
        businesses: atTier.length,
        publishing: publishing.length,
        publishingShare: pct(publishing.length, atTier.length),
      };
    }).filter((t) => t.businesses);

    const installsOf = (cs) => cs.reduce((s, c) => s + c.installs, 0);
    // Research progress, from most to least verified. Colours are one hue,
    // darkest for a found registration, with grey for "not researched".
    const STATUS_INFO = {
      registered: { label: "Live registration found", color: "#2f33a8", text: "#fff" },
      "no-match": { label: "Registers searched, no match", color: "#6366e0", text: "#fff" },
      "not-checked": { label: "Researched, registers not yet searched", color: "#a3a6ef", text: "#111827" },
      "not-researched": { label: "Not yet researched", color: "#e5e7eb", text: "#111827" },
    };
    const registrationStatuses = Object.entries(STATUS_INFO).map(([status, info]) => {
      const businesses = count(derived, (c) => c.registrationStatus === status);
      return { status, ...info, businesses, share: pct(businesses, total) };
    });

    // Businesses per country, for each of the three locations, with map
    // coordinates where countryjs has them.
    const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
    const countryInfo = (code) => {
      let info = null;
      try {
        info = countryjs.info(code);
      } catch {
        /* unknown to countryjs */
      }
      let name = info?.name || code;
      try {
        name = regionNames.of(code) || name;
      } catch {
        /* keep countryjs name */
      }
      const latlng = Array.isArray(info?.latlng) && info.latlng.length === 2 ? info.latlng : EXTRA_LATLNG[code] || null;
      return { name, latlng };
    };
    // The partner and vendor profile views count listings (a business can
    // hold several), against the number of partner or vendor listings; the
    // other views count businesses against all businesses.
    const byCountry = (key, noun = "businesses") => {
      const perListing = Boolean(derived[0]?.listingCountries?.[key]);
      const rows = new Map();
      for (const c of derived) {
        const code = c.countries[key];
        if (!code) continue;
        if (!rows.has(code)) rows.set(code, { code, ...countryInfo(code), businesses: 0, partners: 0, developers: 0, both: 0, enterprise: 0, installs: 0 });
        const row = rows.get(code);
        row.businesses++;
        if (c.hasPartner) row.partners++;
        if (c.hasVendor) row.developers++;
        if (c.hasPartner && c.hasVendor) row.both++;
        if (c.enterprise) row.enterprise++;
        row.installs += c.installs;
      }
      const list = [...rows.values()].sort((a, b) => b.businesses - a.businesses || a.name.localeCompare(b.name));
      const located = list.reduce((s, r) => s + r.businesses, 0);
      const known = perListing ? derived.reduce((s, c) => s + c.listingCountries[key].known, 0) : located;
      const eligible = perListing ? derived.reduce((s, c) => s + c.listingCountries[key].total, 0) : total;
      return { located, known, eligible, noun, unknown: eligible - known, countries: list };
    };
    const geography = {
      operational: { label: "Where they operate", ...byCountry("operational") },
      declared: { label: "Country on the partner profile", ...byCountry("declared", "partners") },
      vendorProfile: { label: "Country on the vendor profile", ...byCountry("vendorProfile", "vendors") },
      registered: { label: "Where the company is registered", ...byCountry("registered") },
    };

    // Corporate footprint: legal entities, where they are incorporated, and
    // whether the countries we hold for each business agree.
    const registeredCos = derived.filter((c) => c.registration);
    const researchedCount = count(derived, (c) => c.researched);
    const tally = (items) => {
      const m = new Map();
      for (const k of items) m.set(k, (m.get(k) || 0) + 1);
      return [...m.entries()].map(([key, n]) => ({ key, businesses: n })).sort((a, b) => b.businesses - a.businesses || a.key.localeCompare(b.key));
    };
    const usStates = tally(registeredCos.map((c) => c.registration.usState).filter(Boolean)).map((r) => ({
      ...r,
      name: r.key,
      installs: registeredCos.filter((c) => c.registration.usState === r.key).reduce((sum, c) => sum + c.installs, 0),
    }));
    const LOCATION_LABELS = {
      declared: "the partner profile",
      vendorProfile: "the vendor profile",
      registered: "the registered company",
      operational: "where it operates",
    };
    const agreement = [
      ["declared", "operational"],
      ["declared", "registered"],
      ["vendorProfile", "operational"],
      ["vendorProfile", "registered"],
      ["registered", "operational"],
    ].map(([a, b]) => {
      const withBoth = derived.filter((c) => c.countries[a] && c.countries[b]);
      const differ = withBoth.filter((c) => c.countries[a] !== c.countries[b]);
      return {
        a,
        b,
        label: `Country on ${LOCATION_LABELS[a]} vs ${LOCATION_LABELS[b]}`,
        businesses: withBoth.length,
        differ: differ.length,
        differShare: pct(differ.length, withBoth.length),
        pairs: tally(differ.map((c) => `${countryInfo(c.countries[a]).name} → ${countryInfo(c.countries[b]).name}`)),
      };
    });
    const footprint = {
      researched: researchedCount,
      registered: registeredCos.length,
      registeredShareOfResearched: pct(registeredCos.length, researchedCount),
      incorporationCountries: geography.registered.countries.length,
      usTotal: usStates.reduce((s, r) => s + r.businesses, 0),
      usStates,
      delawareShareOfUs: pct(usStates.find((r) => r.key === "Delaware")?.businesses || 0, usStates.reduce((s, r) => s + r.businesses, 0)),
      registeredAgent: count(registeredCos, (c) => c.registration.registeredAgent),
      foreignRegistrations: count(derived, (c) => c.foreignRegistrations > 0),
      multiEntity: count(derived, (c) => c.legalEntities > 1),
      multiCountry: derived
        .filter((c) => c.entityCountries.length > 1)
        .map((c) => ({
          name: c.name,
          href: c.partners.length ? `/partners/${c.partners[0].slug}/` : `/vendors/${c.vendors[0].id}/`,
          countries: c.entityCountries.map((code) => countryInfo(code).name),
        }))
        .sort((a, b) => b.countries.length - a.countries.length || a.name.localeCompare(b.name)),
      agreement,
      addresses: {
        elsewhere: count(derived, (c) => c.locationFlags.includes("offshore-moved")),
        elsewhereUnconfirmed: count(derived, (c) => c.locationFlags.includes("possible-offshore") && !c.locationFlags.includes("offshore-moved")),
        registeredAgentAddress: count(derived, (c) => c.locationFlags.includes("registered-agent")),
      },
    };

    const result = {
      footprint,
      geography,
      generatedAt: new Date().toISOString().slice(0, 10),
      enterpriseMinEmployees: E.ENTERPRISE_MIN_EMPLOYEES,
      listings: {
        partners: livePartners.size,
        vendors: liveVendors.size,
        total: livePartners.size + liveVendors.size,
        formerVendors: formerVendors.size,
      },
      summary: {
        businesses: total,
        multiListing: count(derived, (c) => c.listings > 1),
        withPartner: withPartner.length,
        withVendor: withVendor.length,
        both: both.length,
        partnersAlsoPublishingShare: pct(both.length, withPartner.length),
        developersAlsoPartnersShare: pct(both.length, withVendor.length),
        bothInstalls: installsOf(both),
        bothInstallShare: pct(installsOf(both), totalInstalls),
        enterprise: count(derived, (c) => c.enterprise),
        enterpriseInstallShare: pct(installsOf(derived.filter((c) => c.enterprise)), totalInstalls),
        totalInstalls,
        groups: [...groupsById.values()].filter((g) => g.size > 0).length,
        inGroups: count(derived, (c) => c.groupId),
        reviewed: count(derived, (c) => c.reviewedAt || c.listings === 1),
      },
      classes,
      tiers,
      coverage: {
        researched: count(derived, (c) => c.researched),
        registrationStatuses,
        declaredCountry: count(derived, (c) => c.countries.declared),
        vendorProfileCountry: count(derived, (c) => c.countries.vendorProfile),
        registeredCountry: count(derived, (c) => c.countries.registered),
        operationalCountry: count(derived, (c) => c.countries.operational),
      },
      // The businesses that both implement and publish apps, largest first.
      partnerDevelopers: both
        .sort((a, b) => b.installs - a.installs)
        .map((c) => ({
          id: c.id,
          name: c.name,
          bestTier: c.bestTier,
          installs: c.installs,
          partners: c.partners,
          vendors: c.vendors,
          classification: c.classification,
          enterprise: c.enterprise,
        })),
      companies: derived,
      related: relatedListings(linked),
    };

    console.log(
      `[ecosystem] ${result.listings.total} listings -> ${total} businesses; ` +
        `${both.length} both partner and developer; ${result.summary.groups} groups`,
    );
    return result;
  } catch (error) {
    console.error("Error building ecosystem data:", error);
    return null;
  }
};
