// Marketplace concentration analysis for /ecosystem/marketplace/.
//
// Worked out at build time from data the site already has:
//   - the live vendor and app feeds (same URLs and cache as vendors.js and
//     marketplace.js, so this adds no extra network requests),
//   - the daily per-app install history in json/installs/apps/<app_id>.json
//     (back to 2024-12-28), grouped by vendor for trends and momentum.
//
// "Installs" are monday.com's published install counts, which are net of
// uninstalls. They measure reach, not revenue.
const fs = require("fs");
const path = require("path");
const EleventyFetch = require("@11ty/eleventy-fetch");
const { vendorBlockList } = require("./data-filters");

const VENDORS_URL =
  "https://marketplace-ms.monday.com/marketplace_ms/public/marketplace-developers?includeEnrichment=true";
const APPS_URL = "https://cdn.monday.com/public_marketplace_apps";
const HISTORY_DIR = path.join(__dirname, "json/installs/apps");
const REMOVALS_FILE = path.join(__dirname, "json/marketplace/removals.json");
const VENDOR_SNAPSHOT_DIR = path.join(__dirname, "../archive/json/installs/vendors/historical");

// An app with at least this many installs counts as "established" when asking
// how many vendors have more than one.
const ESTABLISHED_APP_INSTALLS = 1000;
const LONG_TAIL_INSTALLS = 100;

const TIERS = { 0: "Not in partner programme", 1: "Bronze", 2: "Silver", 3: "Gold", 4: "Platinum" };
// A tier change undone within this many days is flagged on the page.
const REVERSAL_DAYS = 90;
const TIER_SHORT ={ 0: "No tier", 1: "Bronze", 2: "Silver", 3: "Gold", 4: "Platinum" };

const INSTALL_BANDS = [
  { label: "Under 100", min: 0, max: 99 },
  { label: "100–999", min: 100, max: 999 },
  { label: "1,000–9,999", min: 1000, max: 9999 },
  { label: "10,000–99,999", min: 10000, max: 99999 },
  { label: "100,000+", min: 100000, max: Infinity },
];

const APP_COUNT_BANDS = [
  { label: "None listed (former vendor)", min: 0, max: 0 },
  { label: "1 app", min: 1, max: 1 },
  { label: "2 apps", min: 2, max: 2 },
  { label: "3–5 apps", min: 3, max: 5 },
  { label: "6–10 apps", min: 6, max: 10 },
  { label: "11+ apps", min: 11, max: Infinity },
];

const RANK_BANDS = [1, 5, 10, 20, 50, 100];

const sum = (xs) => xs.reduce((s, x) => s + x, 0);
const pct = (part, whole) => (whole ? (100 * part) / whole : 0);

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(dateString, days) {
  const d = new Date(`${dateString}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return isoDate(d);
}

function median(xs) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

// Gini coefficient: 0 = every vendor has the same installs, 1 = one vendor has them all.
function gini(values) {
  const xs = [...values].sort((a, b) => a - b);
  const n = xs.length;
  const total = sum(xs);
  if (!n || !total) return 0;
  const weighted = xs.reduce((s, x, i) => s + (i + 1) * x, 0);
  return (2 * weighted) / (n * total) - (n + 1) / n;
}

// Herfindahl–Hirschman Index on a 0–10,000 scale. Competition authorities
// treat under 1,500 as unconcentrated and over 2,500 as highly concentrated.
function hhi(values) {
  const total = sum(values);
  if (!total) return 0;
  return sum(values.map((x) => (100 * x / total) ** 2));
}

function concentration(values) {
  const desc = [...values].filter((x) => x > 0).sort((a, b) => b - a);
  const total = sum(desc);
  const topShare = (n) => pct(sum(desc.slice(0, n)), total);
  const vendorsFor = (target) => {
    let running = 0;
    for (let i = 0; i < desc.length; i++) {
      running += desc[i];
      if (running >= (target / 100) * total) return i + 1;
    }
    return desc.length;
  };
  return {
    vendors: desc.length,
    total,
    top1: topShare(1),
    top5: topShare(5),
    top10: topShare(10),
    top20: topShare(20),
    gini: gini(desc),
    hhi: hhi(desc),
    vendorsFor50: vendorsFor(50),
    vendorsFor80: vendorsFor(80),
    vendorsFor90: vendorsFor(90),
  };
}

// Lorenz curve: cumulative share of installs held by the smallest x% of vendors.
// Sampled to ~100 points for an inline SVG.
function lorenz(values) {
  const xs = [...values].filter((x) => x > 0).sort((a, b) => a - b);
  const total = sum(xs);
  const n = xs.length;
  const points = [{ x: 0, y: 0 }];
  if (!n || !total) return points;
  const step = Math.max(1, Math.floor(n / 100));
  let running = 0;
  xs.forEach((x, i) => {
    running += x;
    if ((i + 1) % step === 0 || i === n - 1) {
      points.push({ x: pct(i + 1, n), y: pct(running, total) });
    }
  });
  return points;
}

// Per-app install history, as sorted [date, count] pairs.
function loadHistories() {
  const histories = new Map();
  for (const file of fs.readdirSync(HISTORY_DIR)) {
    if (!/^\d+\.json$/.test(file)) continue;
    try {
      const data = JSON.parse(fs.readFileSync(path.join(HISTORY_DIR, file), "utf-8"));
      const rows = (data.history || [])
        .map((h) => [h.date, parseInt(h.count, 10)])
        .filter(([, c]) => Number.isFinite(c))
        .sort((a, b) => (a[0] < b[0] ? -1 : 1));
      if (rows.length) histories.set(parseInt(data.appId ?? file, 10), rows);
    } catch (error) {
      console.error(`[marketplaceConcentration] Skipping ${file}:`, error.message);
    }
  }
  return histories;
}

// Installs on a date: the latest reading on or before it, or 0 if the app
// wasn't being tracked yet (or didn't exist).
function installsOn(rows, date) {
  let lo = 0;
  let hi = rows.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (rows[mid][0] <= date) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found === -1 ? 0 : rows[found][1];
}

// app_id -> vendor id. The app feed keeps delisted apps, and removals.json
// remembers the owner of apps that have since vanished from the feed.
function appOwners(apps) {
  const owners = new Map();
  try {
    const removals = JSON.parse(fs.readFileSync(REMOVALS_FILE, "utf-8"));
    for (const event of removals.events || []) {
      const vendorId = event.app?.marketplace_developer_id;
      const appId = event.app?.app_id ?? event.app_id;
      if (vendorId && appId) owners.set(parseInt(appId, 10), vendorId);
    }
  } catch (error) {
    console.error("[marketplaceConcentration] Could not read removals:", error.message);
  }
  for (const app of apps) owners.set(app.app_id, app.marketplace_developer_id);
  return owners;
}

// Daily copies of the vendor feed. Only complete snapshots are used: on many
// days between December 2024 and June 2025 the file is a backfilled copy with
// the tier missing for a large share of vendors. Snapshots before 10 June 2025
// came from a feed without vendor IDs, so those vendors are matched by name.
function loadTierSnapshots() {
  const snapshots = [];
  let files = [];
  try {
    files = fs.readdirSync(VENDOR_SNAPSHOT_DIR).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  } catch (error) {
    console.error("[marketplaceConcentration] No vendor snapshots:", error.message);
    return snapshots;
  }
  for (const file of files) {
    let list;
    try {
      list = JSON.parse(fs.readFileSync(path.join(VENDOR_SNAPSHOT_DIR, file), "utf-8")).marketplace_developers;
    } catch (error) {
      continue;
    }
    if (!Array.isArray(list) || !list.length) continue;
    if (list.some((v) => v.partners_program === undefined || v.partners_program === null)) continue;
    snapshots.push({
      date: file.slice(0, 10),
      vendors: list.map((v) => ({ id: v.id ?? null, name: (v.name || "").trim(), tier: v.partners_program || 0 })),
    });
  }
  return snapshots;
}

// Tier changes per vendor across the complete snapshots. A new tier counts
// once it appears in two snapshots in a row (or in the latest one), so a
// one-day glitch in the feed is not reported as two changes.
function tierChanges(snapshots, universe) {
  if (snapshots.length < 2) return null;
  const nameToId = new Map();
  for (const s of snapshots) for (const v of s.vendors) if (v.id) nameToId.set(v.name, v.id);

  const timelines = new Map();
  snapshots.forEach((s, index) => {
    for (const v of s.vendors) {
      const id = v.id ?? nameToId.get(v.name);
      if (!id || !universe.has(id)) continue;
      if (!timelines.has(id)) timelines.set(id, []);
      const timeline = timelines.get(id);
      if (timeline.length && timeline[timeline.length - 1].index === index) continue;
      timeline.push({ index, date: s.date, tier: v.tier });
    }
  });

  const from = snapshots[0].date;
  const lastIndex = snapshots.length - 1;
  const changes = [];
  const arrivals = [];
  for (const [id, timeline] of timelines) {
    const vendor = universe.get(id);
    const first = timeline[0];
    if (first.index > 0 && (!vendor.createdAt || vendor.createdAt >= from)) {
      // Counted by account creation year, as in the join-year table.
      arrivals.push({ id, date: first.date, year: (vendor.createdAt || first.date).slice(0, 4), tier: first.tier });
    }
    let current = first.tier;
    let lastSeen = first.date;
    for (let i = 1; i < timeline.length; i++) {
      const entry = timeline[i];
      const next = timeline[i + 1];
      if (entry.tier !== current && (entry.index === lastIndex || (next && next.tier === entry.tier))) {
        changes.push({ id, after: lastSeen, date: entry.date, from: current, to: entry.tier });
        current = entry.tier;
      }
      if (entry.tier === current) lastSeen = entry.date;
    }
  }
  return { from, to: snapshots[lastIndex].date, snapshots: snapshots.length, changes, arrivals };
}

function monthStarts(fromDate, toDate) {
  const dates = [];
  let d = new Date(`${fromDate.slice(0, 7)}-01T00:00:00Z`);
  if (isoDate(d) < fromDate) d.setUTCMonth(d.getUTCMonth() + 1);
  while (isoDate(d) <= toDate) {
    dates.push(isoDate(d));
    d.setUTCMonth(d.getUTCMonth() + 1);
  }
  return dates;
}

module.exports = async function () {
  try {
    const [vendorData, appData] = await Promise.all([
      EleventyFetch(VENDORS_URL, { duration: "1d", type: "json" }),
      EleventyFetch(APPS_URL, { duration: "1d", type: "json" }),
    ]);

    const apps = appData.marketplace_apps.filter(
      (app) => !vendorBlockList.includes(app.marketplace_developer_id),
    );
    // Same universe as /vendors/: every vendor with at least one install.
    const vendorList = vendorData.marketplace_developers.filter(
      (v) => !vendorBlockList.includes(v.id) && v.installs,
    );

    const histories = loadHistories();
    const owners = appOwners(apps);
    const appIdsByVendor = new Map();
    for (const [appId, vendorId] of owners) {
      if (!histories.has(appId)) continue;
      if (!appIdsByVendor.has(vendorId)) appIdsByVendor.set(vendorId, []);
      appIdsByVendor.get(vendorId).push(appId);
    }

    let latestDate = "";
    let earliestDate = "9999-12-31";
    for (const rows of histories.values()) {
      if (rows[rows.length - 1][0] > latestDate) latestDate = rows[rows.length - 1][0];
      if (rows[0][0] < earliestDate) earliestDate = rows[0][0];
    }
    const vendorInstallsOn = (vendorId, date) =>
      sum((appIdsByVendor.get(vendorId) || []).map((id) => installsOn(histories.get(id), date)));

    const date90 = addDays(latestDate, -90);
    const date365 = addDays(latestDate, -365);
    const historyCovers365 = earliestDate <= date365;

    const vendors = vendorList.map((v) => {
      const own = apps.filter((a) => a.marketplace_developer_id === v.id);
      const listed = own.filter((a) => a.marketplace_category_ids.length > 0);
      const historyNow = vendorInstallsOn(v.id, latestDate);
      const established = listed.filter(
        (a) => installsOn(histories.get(a.app_id) || [], latestDate) >= ESTABLISHED_APP_INSTALLS,
      ).length;
      return {
        id: v.id,
        name: v.name,
        tier: v.partners_program || 0,
        tierName: TIERS[v.partners_program || 0] || TIERS[0],
        createdAt: v.created_at ? v.created_at.slice(0, 10) : null,
        joinedYear: v.created_at ? parseInt(v.created_at.slice(0, 4), 10) : null,
        installs: v.installs,
        apps: own.length,
        listedApps: listed.length,
        delistedApps: own.length - listed.length,
        establishedApps: established,
        former: own.length > 0 && listed.length === 0,
        change90: historyNow - vendorInstallsOn(v.id, date90),
        change365: historyCovers365 ? historyNow - vendorInstallsOn(v.id, date365) : null,
      };
    });

    vendors.sort((a, b) => b.installs - a.installs);
    const totalInstalls = sum(vendors.map((v) => v.installs));
    let running = 0;
    vendors.forEach((v, i) => {
      running += v.installs;
      v.rank = i + 1;
      v.share = pct(v.installs, totalInstalls);
      v.cumulativeShare = pct(running, totalInstalls);
    });

    const active = vendors.filter((v) => !v.former);
    const former = vendors.filter((v) => v.former);
    const installs = vendors.map((v) => v.installs);

    const rankBands = RANK_BANDS.filter((n) => n < vendors.length).map((n) => ({
      label: n === 1 ? "Largest vendor" : `Top ${n}`,
      vendors: n,
      share: pct(sum(installs.slice(0, n)), totalInstalls),
    }));
    rankBands.push({ label: `All ${vendors.length}`, vendors: vendors.length, share: 100 });

    const installBands = INSTALL_BANDS.map((band) => {
      const inBand = vendors.filter((v) => v.installs >= band.min && v.installs <= band.max);
      const bandInstalls = sum(inBand.map((v) => v.installs));
      return {
        label: band.label,
        vendors: inBand.length,
        vendorShare: pct(inBand.length, vendors.length),
        installs: bandInstalls,
        installShare: pct(bandInstalls, totalInstalls),
      };
    });

    const appCountBands = APP_COUNT_BANDS.map((band) => {
      const inBand = vendors.filter((v) => v.listedApps >= band.min && v.listedApps <= band.max);
      const bandInstalls = sum(inBand.map((v) => v.installs));
      return {
        label: band.label,
        vendors: inBand.length,
        vendorShare: pct(inBand.length, vendors.length),
        installs: bandInstalls,
        installShare: pct(bandInstalls, totalInstalls),
      };
    });

    const tiers = [4, 3, 2, 1, 0].map((tier) => {
      const inTier = vendors.filter((v) => v.tier === tier);
      const tierInstalls = sum(inTier.map((v) => v.installs));
      return {
        tier,
        label: TIERS[tier],
        vendors: inTier.length,
        installs: tierInstalls,
        installShare: pct(tierInstalls, totalInstalls),
        medianInstalls: median(inTier.map((v) => v.installs)),
      };
    });

    const years = [...new Set(vendors.map((v) => v.joinedYear).filter(Boolean))].sort();
    const cohorts = years.map((year) => {
      const inYear = vendors.filter((v) => v.joinedYear === year);
      const yearInstalls = sum(inYear.map((v) => v.installs));
      return {
        year,
        vendors: inYear.length,
        active: inYear.filter((v) => !v.former).length,
        former: inYear.filter((v) => v.former).length,
        installs: yearInstalls,
        installShare: pct(yearInstalls, totalInstalls),
        medianInstalls: median(inYear.map((v) => v.installs)),
      };
    });

    // Month-by-month concentration, from per-app history grouped by each app's
    // current owner.
    // The last point is today's live feed, the same figures as the headline
    // numbers, so the page has one current total rather than two.
    const trendPoint = (date, c, live = false) => ({
      date, live, vendors: c.vendors, total: c.total, top10: c.top10, top20: c.top20, hhi: c.hhi, gini: c.gini,
    });
    const today = isoDate(new Date());
    const trend = monthStarts(earliestDate, latestDate)
      .filter((date) => date < today)
      .map((date) => trendPoint(date, concentration(vendors.map((v) => vendorInstallsOn(v.id, date)))));
    trend.push(trendPoint(today, concentration(installs), true));

    const momentum = (key) => {
      const rows = vendors.filter((v) => v[key] !== null);
      const growers = rows.filter((v) => v[key] > 0).sort((a, b) => b[key] - a[key]);
      const totalGrowth = sum(growers.map((v) => v[key]));
      return {
        netChange: sum(rows.map((v) => v[key])),
        growing: growers.length,
        flat: rows.filter((v) => v[key] === 0).length,
        shrinking: rows.filter((v) => v[key] < 0).length,
        grossGrowth: totalGrowth,
        top10GrowthShare: pct(sum(growers.slice(0, 10).map((v) => v[key])), totalGrowth),
        topGrowers: growers.slice(0, 10).map((v) => ({ id: v.id, name: v.name, change: v[key], installs: v.installs })),
      };
    };

    // Tier changes, split into vendors that already existed when their tier
    // changed and vendor accounts that had a tier when first recorded.
    const byId = new Map(vendors.map((v) => [v.id, v]));
    const tierLog = tierChanges(loadTierSnapshots(), byId);
    let tierHistory = null;
    if (tierLog) {
      const describe = (id, date) => {
        const v = byId.get(id);
        return {
          id, name: v.name, createdAt: v.createdAt, tierNow: TIER_SHORT[v.tier] || TIER_SHORT[0],
          installsAt: vendorInstallsOn(id, date), installsNow: v.installs,
        };
      };
      const changes = tierLog.changes
        .map((c) => ({
          ...describe(c.id, c.date),
          after: c.after, date: c.date, gap: c.after !== addDays(c.date, -1),
          from: TIER_SHORT[c.from], to: TIER_SHORT[c.to], up: c.to > c.from,
        }))
        .sort((a, b) => (a.date === b.date ? a.name.localeCompare(b.name) : a.date < b.date ? 1 : -1));
      // A tier that the feed shows briefly and then takes back to the previous
      // one. Reported as published, with a note on the page.
      const reversals = [];
      for (const c of changes) {
        const undo = changes.find(
          (d) => d.id === c.id && d.date > c.date && d.from === c.to && d.to === c.from &&
            d.date <= addDays(c.date, REVERSAL_DAYS),
        );
        if (!undo) continue;
        c.reversed = true;
        undo.reversed = true;
        reversals.push({ id: c.id, name: c.name, tier: c.to, previous: c.from, from: c.date, until: undo.date });
      }
      const arrivals = tierLog.arrivals.sort((a, b) => (a.date < b.date ? 1 : -1));
      const arrivedWithTier = arrivals
        .filter((a) => a.tier > 0)
        .map((a) => ({ ...describe(a.id, a.date), date: a.date, tier: TIER_SHORT[a.tier] }));
      const years = [...new Set([...changes.map((c) => c.date), ...arrivals.map((a) => a.year)].map((d) => d.slice(0, 4)))]
        .sort()
        .reverse()
        .map((year) => {
          const inYear = changes.filter((c) => c.date.startsWith(year));
          const arrivedInYear = arrivals.filter((a) => a.year === year);
          return {
            year,
            up: inYear.filter((c) => c.up).length,
            down: inYear.filter((c) => !c.up).length,
            arrivals: arrivedInYear.length,
            arrivalsWithTier: arrivedInYear.filter((a) => a.tier > 0).length,
          };
        });
      // Whole calendar months from the newest change to the latest snapshot. A
      // long quiet spell suggests monday.com hasn't applied a quarterly review.
      const lastChange = changes[0]?.date || null;
      let monthsSinceLastChange = null;
      if (lastChange) {
        const [y1, m1, d1] = lastChange.split("-").map(Number);
        const [y2, m2, d2] = tierLog.to.split("-").map(Number);
        monthsSinceLastChange = (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
      }
      tierHistory = {
        lastChange,
        monthsSinceLastChange,
        from: tierLog.from,
        to: tierLog.to,
        snapshots: tierLog.snapshots,
        years,
        changes,
        reversals,
        reversalDays: REVERSAL_DAYS,
        arrivedWithTier,
        arrivals: arrivals.length,
      };
    }

    const result = {
      generatedAt: today,
      historyFrom: earliestDate,
      historyTo: latestDate,
      date90,
      date365: historyCovers365 ? date365 : null,
      thresholds: { establishedAppInstalls: ESTABLISHED_APP_INSTALLS, longTailInstalls: LONG_TAIL_INSTALLS },
      summary: {
        vendors: vendors.length,
        activeVendors: active.length,
        formerVendors: former.length,
        formerInstalls: sum(former.map((v) => v.installs)),
        formerInstallShare: pct(sum(former.map((v) => v.installs)), totalInstalls),
        totalInstalls,
        apps: apps.length,
        listedApps: apps.filter((a) => a.marketplace_category_ids.length > 0).length,
        longTailVendors: vendors.filter((v) => v.installs < LONG_TAIL_INSTALLS).length,
        multiEstablishedVendors: vendors.filter((v) => v.establishedApps >= 2).length,
        anyEstablishedVendors: vendors.filter((v) => v.establishedApps >= 1).length,
        medianInstalls: median(installs),
        meanInstalls: vendors.length ? totalInstalls / vendors.length : 0,
        ...concentration(installs),
      },
      rankBands,
      installBands,
      appCountBands,
      tiers,
      tierHistory,
      cohorts,
      trend,
      // Rounded-up ceiling for the trend chart's y axis (always from 0), with headroom for the end labels.
      trendTop10Max: Math.ceil((Math.max(...trend.map((t) => t.top10)) + 5) / 10) * 10,
      lorenz: lorenz(installs),
      momentum90: momentum("change90"),
      momentum365: historyCovers365 ? momentum("change365") : null,
      topVendors: vendors.slice(0, 20),
      vendors,
    };

    console.log(
      `[marketplaceConcentration] ${vendors.length} vendors, ${totalInstalls} installs, ` +
        `top 10 hold ${result.summary.top10.toFixed(1)}%, history ${earliestDate}–${latestDate}`,
    );
    return result;
  } catch (error) {
    console.error("Error building marketplace concentration data:", error);
    return null;
  }
};
