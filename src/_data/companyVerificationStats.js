// Coverage figures for the company verification methodology page
// (src/company-verification.njk), worked out from vendor-details.json and
// partner-details.json at build time so the page never goes stale.
const fs = require("fs");
const path = require("path");

const DEAD = /dissolved|inactive|deleted|struck|withdrawn|forfeit|revoked|terminated|liquidat|closed|removed|ceased|cancel/i;

function read(file) {
  try {
    return Object.values(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", file), "utf-8")));
  } catch (error) {
    console.error(`Error reading ${file}:`, error);
    return [];
  }
}

function summarise(entries) {
  const live = (e) => (e.registrations || []).some((r) => !DEAD.test(r.status || ""));
  const official = (e) =>
    (e.registrations || []).some((r) => !DEAD.test(r.status || "") && !/^OpenCorporates/.test(r.register || ""));
  const dates = entries.map((e) => e.lastVerified).filter(Boolean).sort();
  return {
    total: entries.length,
    withCountry: entries.filter((e) => e.address?.countryCode).length,
    withLegalName: entries.filter((e) => e.legalName).length,
    withStreet: entries.filter((e) => e.address?.street).length,
    registerChecked: entries.filter((e) => e.registrationsCheckedAt).length,
    registered: entries.filter(live).length,
    registeredOfficial: entries.filter(official).length,
    checkedNoMatch: entries.filter((e) => e.registrationsCheckedAt && !live(e)).length,
    offshoreMoved: entries.filter((e) => e.locationFlag === "offshore-moved").length,
    possibleOffshore: entries.filter((e) => e.locationFlag === "possible-offshore").length,
    registeredAgent: entries.filter((e) => e.locationFlag === "registered-agent").length,
    oldestVerified: dates[0] || null,
    newestVerified: dates[dates.length - 1] || null,
  };
}

module.exports = function () {
  return {
    vendors: summarise(read("vendor-details.json")),
    partners: summarise(read("partner-details.json")),
  };
};
