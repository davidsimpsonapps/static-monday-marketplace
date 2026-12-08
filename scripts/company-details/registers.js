#!/usr/bin/env node
// Query a country's official company register (or OpenCorporates as a
// fallback) for a company: registered name and number, status, registered
// address and — where the register publishes them — directors.
//
//   node scripts/company-details/registers.js GB "Tower Apps Ltd"
//   node scripts/company-details/registers.js FR "Synolia"
//   node scripts/company-details/registers.js BR --id 19131243000197   (CNPJ)
//   node scripts/company-details/registers.js US "Polished Geek LLC"  (OpenCorporates, all states)
//
// Also used as a module: lookup(countryCode, name, { id }) -> [records],
// where a record is { register, id, name, status, url, address, people: [{name, role}] }.
//
// Registers with directors: GB (Companies House), FR (annuaire-entreprises),
// NO (Brønnøysund), CZ (ARES), SK (RPO), BE (KBO), IN (MCA data via Falconebiz), BR (CNPJ via BrasilAPI, needs the CNPJ).
// Registers without directors: IL (Registrar of Companies, data.gov.il),
// NL (KvK), DE (Unternehmensregister), FI (PRH), PL (KRS, by number), PK (SECP), EE (e-Äriregister), CH (Zefix), AU (ABN Lookup), SG (ACRA, data.gov.sg),
// LV (Uzņēmumu reģistrs, data.gov.lv), DK (CVR via cvrapi.dk), and OpenCorporates for
// everything else (US states, CA, HK, ...; officers there
// need a login, but the registered agent is shown for US companies).
// Be gentle: OpenCorporates is rate-limited, so calls are spaced out.

const ch = require("./companies-house");

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T = (s) =>
  (s || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
// Some registers rate-limit with intermittent 403/429s, so retry with backoff.
async function get(url, opts = {}, attempt = 1) {
  const res = await fetch(url, { ...opts, headers: { "User-Agent": UA, ...(opts.headers || {}) }, signal: AbortSignal.timeout(30000) });
  if ((res.status === 403 || res.status === 429) && attempt < 4) {
    await sleep(3000 * attempt);
    return get(url, opts, attempt + 1);
  }
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}
const titleCase = (s) =>
  (s || "")
    .toLowerCase()
    .replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

// ---------- adapters ----------

async function gb(name) {
  const hits = await ch.search(name);
  const out = [];
  for (const [n] of hits.slice(0, 3)) {
    const r = await ch.lookup(n);
    out.push({
      register: "Companies House",
      sourceType: "companies-house",
      id: r.id,
      name: r.name,
      status: r.status,
      url: r.url,
      address: r.address,
      people: r.officers.map((o) => ({ name: o.name, role: o.role, residence: o.residence, nationality: o.nationality })),
    });
  }
  return out;
}

async function fr(name) {
  const d = await (await get(`https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(name)}&per_page=5`)).json();
  return (d.results || []).map((r) => ({
    register: "Annuaire des Entreprises (INSEE/RNE)",
    sourceType: "business-register",
    id: r.siren,
    label: `SIREN ${r.siren}`,
    name: r.nom_raison_sociale || r.nom_complet,
    status: r.etat_administratif === "A" ? "Active" : "Closed",
    url: `https://annuaire-entreprises.data.gouv.fr/entreprise/${r.siren}`,
    address: r.siege?.adresse,
    addressParts: r.siege && { street: [r.siege.numero_voie, r.siege.type_voie, r.siege.libelle_voie].filter(Boolean).join(" "), city: r.siege.libelle_commune, postalCode: r.siege.code_postal },
    people: (r.dirigeants || [])
      .filter((p) => p.type_dirigeant === "personne physique")
      .map((p) => ({ name: titleCase(`${(p.prenoms || "").split(" ")[0]} ${p.nom}`), role: p.qualite })),
  }));
}

const IL_RESOURCE = "f004176c-b85f-4542-8901-7b3176f9a054";
// Israel: by company number (opts.id, e.g. from the company's own legal
// pages; many companies are registered only under a Hebrew name, which a
// name search for the brand won't find) or by name.
async function il(name, { id } = {}) {
  const query = id
    ? `filters=${encodeURIComponent(JSON.stringify({ "מספר חברה": Number(String(id).replace(/\D/g, "")) }))}`
    : `q=${encodeURIComponent(name)}`;
  const d = await (await get(`https://data.gov.il/api/3/action/datastore_search?resource_id=${IL_RESOURCE}&${query}&limit=5`)).json();
  return (d.result?.records || []).map((r) => {
    const n = r["מספר חברה"];
    return {
      register: "Israeli Registrar of Companies (data.gov.il)",
      sourceType: "business-register",
      id: String(n),
      label: `Israeli company no. ${n}`,
      name: r["שם באנגלית"] || r["שם חברה"],
      nameHe: r["שם חברה"],
      status: r["סטטוס חברה"],
      url: `https://data.gov.il/dataset/ica_companies/resource/${IL_RESOURCE}?filters=%7B%22%D7%9E%D7%A1%D7%A4%D7%A8%20%D7%97%D7%91%D7%A8%D7%94%22%3A%22${n}%22%7D`,
      address: [r["שם רחוב"], r["מספר בית"], r["שם עיר"], r["מיקוד"]].filter(Boolean).join(" "),
      people: [],
      ...(id ? { how: "id-from-site" } : {}),
    };
  });
}

async function ee(name) {
  // the e-Äriregister API rejects browser-like user agents from scripts
  const d = await (await get(`https://ariregister.rik.ee/est/api/autocomplete?q=${encodeURIComponent(name)}`, { headers: { "User-Agent": "curl/8.7.1", Accept: "application/json" } })).json();
  return (d.data || []).slice(0, 5).map((r) => ({
    register: "Estonian e-Business Register",
    sourceType: "business-register",
    id: String(r.reg_code),
    label: `Estonian registry code ${r.reg_code}`,
    name: r.name,
    status: r.status === "R" ? "Registered" : r.status,
    url: `https://ariregister.rik.ee/eng/company/${r.reg_code}`,
    address: [r.legal_address, r.zip_code].filter(Boolean).join(", "),
    people: [],
  }));
}

// Singapore: ACRA's corporate entities, published on data.gov.sg as a
// collection of 27 datasets, each searchable via CKAN. data.gov.sg throttles
// bursts, so requests are spaced out (get() retries on 429).
let sgDatasets = null;
async function sg(name, { id } = {}) {
  if (!sgDatasets) {
    const meta = await (await get("https://api-production.data.gov.sg/v2/public/api/collections/2/metadata")).json();
    sgDatasets = meta.data.collectionMetadata.childDatasets;
  }
  // q rejects punctuation and matches any one word, so drop the legal form
  // and keep only hits whose name contains every remaining word
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\b(pte|ltd|limited|private|llp|lp|inc|corp|singapore)\b/gi, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!id && !words.length) return [];
  const COMMON = /^(solutions?|technolog(y|ies)|software|consult(ing|ants?)|services?|group|digital|labs?|apps?|global|systems?|holdings?|international|asia|pacific|tech|ventures?|partners?|enterprises?|trading|the|and)$/i;
  const distinctive = words.filter((w) => !COMMON.test(w));
  const longest = [...(distinctive.length ? distinctive : words)].sort((a, b) => b.length - a.length)[0];
  const query = id ? `filters=${encodeURIComponent(JSON.stringify({ uen: id }))}` : `q=${encodeURIComponent(longest)}`;
  const out = [];
  for (const ds of sgDatasets) {
    await sleep(1500);
    const d = await (await get(`https://data.gov.sg/api/action/datastore_search?resource_id=${ds}&${query}&limit=50`)).json();
    for (const r of d.result?.records || []) {
      const upper = (r.entity_name || "").toUpperCase();
      if (!id && !words.every((w) => upper.includes(w.toUpperCase()))) continue;
      const unit = r.level_no && r.unit_no ? `#${r.level_no}-${r.unit_no}` : null;
      out.push({
        register: "ACRA (Accounting and Corporate Regulatory Authority, Singapore)",
        sourceType: "business-register",
        id: r.uen,
        label: `Singapore UEN ${r.uen}`,
        name: T(r.entity_name),
        status: r.entity_status_description || null,
        companyType: r.company_type_description || r.entity_type_description || null,
        url: `https://data.gov.sg/datasets/${ds}/view`,
        address:
          [[r.block, r.street_name].filter(Boolean).join(" "), unit, r.building_name, r.postal_code && `Singapore ${r.postal_code}`]
            .filter((x) => x && x !== "na")
            .join(", ") || null,
        people: [],
      });
    }
    if (id && out.length) break;
  }
  return out.slice(0, 5);
}

// Latvia: Uzņēmumu reģistrs (Register of Enterprises) open data on data.gov.lv.
const LV_RESOURCE = "25e80bf3-f107-4ab4-89ef-251b5b9374e9";
async function lv(name, { id } = {}) {
  const query = id ? `filters=${encodeURIComponent(JSON.stringify({ regcode: Number(id) }))}` : `q=${encodeURIComponent(name)}`;
  const d = await (await get(`https://data.gov.lv/dati/api/3/action/datastore_search?resource_id=${LV_RESOURCE}&${query}&limit=5`)).json();
  return (d.result?.records || []).map((r) => ({
    register: "Uzņēmumu reģistrs (Register of Enterprises of Latvia)",
    sourceType: "business-register",
    id: String(r.regcode),
    label: `Latvian registration no. ${r.regcode}`,
    name: T(r.name),
    status: r.terminated ? `Terminated ${String(r.terminated).slice(0, 10)}` : (r.closed || "").trim() ? "Closed" : "Registered",
    companyType: r.type_text || null,
    url: `https://data.gov.lv/dati/dataset/uz/resource/${LV_RESOURCE}?filters=regcode%3A${r.regcode}`,
    address: [r.address, r.index && `LV-${r.index}`].filter(Boolean).join(", ") || null,
    people: [],
  }));
}

// Denmark: CVR (Central Business Register) via cvrapi.dk, which returns the
// single best match. Free use is capped at about 50 lookups a day.
async function dk(name, { id } = {}) {
  const q = id ? `vat=${encodeURIComponent(id)}` : `search=${encodeURIComponent(name)}`;
  const res = await fetch(`https://cvrapi.dk/api?${q}&country=dk`, { headers: { "User-Agent": "static-monday-marketplace register check" }, signal: AbortSignal.timeout(30000) });
  if (res.status === 429 || res.status === 403) throw new RegisterRateLimited(`cvrapi.dk daily limit reached (${res.status})`);
  const r = await res.json();
  if (r.error || !r.vat) return [];
  return [
    {
      register: "CVR (Danish Central Business Register)",
      sourceType: "business-register",
      id: String(r.vat),
      label: `Danish CVR no. ${r.vat}`,
      name: T(r.name),
      status: r.enddate ? `Ceased ${r.enddate}` : r.creditbankrupt ? "Bankrupt" : "Active",
      companyType: r.companydesc || null,
      url: `https://datacvr.virk.dk/enhed/virksomhed/${r.vat}`,
      address: [r.address, [r.zipcode, r.city].filter(Boolean).join(" ")].filter(Boolean).join(", ") || null,
      people: [],
    },
  ];
}

async function no(name) {
  const d = await (await get(`https://data.brreg.no/enhetsregisteret/api/enheter?navn=${encodeURIComponent(name)}&size=5`)).json();
  const out = [];
  for (const e of d._embedded?.enheter || []) {
    let people = [];
    try {
      const roles = await (await get(`https://data.brreg.no/enhetsregisteret/api/enheter/${e.organisasjonsnummer}/roller`)).json();
      for (const g of roles.rollegrupper || [])
        for (const r of g.roller || [])
          if (r.person && !r.fratraadt)
            people.push({ name: titleCase(`${r.person.navn.fornavn} ${r.person.navn.etternavn}`), role: r.type.beskrivelse });
    } catch {
      /* no roles */
    }
    const a = e.forretningsadresse || e.postadresse || {};
    out.push({
      register: "Brønnøysund Register Centre",
      sourceType: "business-register",
      id: e.organisasjonsnummer,
      label: `Org. no. ${e.organisasjonsnummer}`,
      name: e.navn,
      status: e.konkurs ? "Bankrupt" : "Registered",
      url: `https://virksomhet.brreg.no/nb/oppslag/enheter/${e.organisasjonsnummer}`,
      address: [...(a.adresse || []), a.postnummer, a.poststed, a.land].filter(Boolean).join(", "),
      people,
    });
  }
  return out;
}

// KvK (Dutch Business Register). Uses the JSON API behind kvk.nl/en/search;
// the profileId is the public one from https://www.kvk.nl/config.env.js
// (NEXT_PUBLIC_SEARCH_V2_GENERAL_SEARCH_PROFILE_ID). No directors without a
// paid extract.
const KVK_PROFILE_ID = "5C10A89D-635E-49CC-94B8-042DD533B64A";
const kvkPostcode = (p) => (p || "").replace(/^(\d{4})\s*([A-Z]{2})$/i, "$1 $2");
async function nl(name) {
  const url = `https://web-api.kvk.nl/zoeken/v3/search?q=${encodeURIComponent(name)}&language=en&site=handelsregister&size=50&start=0`;
  const d = await (await get(url, { headers: { profileId: KVK_PROFILE_ID, Origin: "https://www.kvk.nl", Referer: "https://www.kvk.nl/" } })).json();
  // one row per KvK number: prefer the current main branch over the
  // legal-entity row and over older (NMP) copies
  const rank = (i) => (i.bron === "Actueel" ? 2 : 0) + (i.inschrijvingstype === "Hoofdvestiging" ? 1 : 0);
  const byId = new Map();
  for (const i of d.data?.items || []) {
    const prev = byId.get(i.kvkNummer);
    const tradeNames = [...new Set([...(prev?.tradeNames || []), i.naam, i.statutaireNaam, ...(i.huidigeHandelsNamen || [])].filter(Boolean))];
    const best = !prev || rank(i) > rank(prev.raw) ? i : prev.raw;
    // the legal-entity row carries the statutory name; branch rows carry a trade name
    const legal = i.inschrijvingstype === "Rechtspersoon" ? i.naam : prev?.legal;
    byId.set(i.kvkNummer, { raw: best, tradeNames, legal });
  }
  return [...byId.values()].map(({ raw: i, tradeNames, legal }) => {
    const a = i.bezoeklocatie || i.postlocatie || {};
    const street = [a.straat, [a.huisnummer, a.huisnummerToevoeging].filter(Boolean).join(" ")].filter(Boolean).join(" ") || null;
    return {
      register: "KvK (Dutch Business Register)",
      sourceType: "business-register",
      jurisdictionName: "Netherlands",
      id: i.kvkNummer,
      label: `KvK ${i.kvkNummer}`,
      name: legal || i.statutaireNaam || i.naam,
      tradeName: i.naam,
      tradeNames,
      companyType: i.rechtsvormOmschrijving || null,
      status: i.actief ? "Registered" : "Inactive",
      url: `https://www.kvk.nl/en/search/?source=all&q=${i.kvkNummer}&start=0&site=kvk2014`,
      address: [street, [kvkPostcode(a.postcode), a.plaats].filter(Boolean).join(" ")].filter(Boolean).join(", ") || null,
      addressParts: street && { street, city: a.plaats || null, postalCode: kvkPostcode(a.postcode) || null },
      activity: (i.activiteitomschrijving || "").replace(/\s+/g, " ").trim() || null,
      branch: i.vestigingsnummer || null,
      people: [],
    };
  });
}

// Unternehmensregister (German company register). Its search page renders the
// results server-side once it has a token from /api/search-token, and embeds
// them as JSON in the Next.js flight data. Gives legal name, seat, register
// court + number, EUID and name history; addresses and directors are only in
// the register documents, which sit behind a captcha.
const UR = "https://www.unternehmensregister.de";
async function de(name) {
  const tokenRes = await get(`${UR}/api/search-token`);
  const cookie = (tokenRes.headers.getSetCookie?.() || []).map((c) => c.split(";")[0]).join("; ");
  const { token } = await tokenRes.json();
  const html = await (await get(`${UR}/en/registerPortal?companyName=${encodeURIComponent(name)}&searchToken=${encodeURIComponent(token)}`, { headers: cookie ? { Cookie: cookie } : {} })).text();
  const flight = [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)].map((m) => JSON.parse(m[1])).join("");
  const i = flight.indexOf('"companies":[');
  if (i < 0) return [];
  let depth = 0, j = i + '"companies":'.length, k = j;
  for (; k < flight.length; k++) {
    if (flight[k] === "[") depth++;
    else if (flight[k] === "]" && --depth === 0) break;
  }
  return JSON.parse(flight.slice(j, k + 1)).map((c) => {
    const court = c.registerCourt?.name;
    const number = `${c.registerType?.name || ""} ${c.registerNumber}`.trim();
    const former = (c.companyHistory || []).map((h) => h.companyName).filter((n) => n !== c.name);
    return {
      register: "Unternehmensregister (German company register)",
      sourceType: "business-register",
      jurisdictionName: "Germany",
      id: `${number}${court ? ` (Amtsgericht ${court})` : ""}`,
      label: `${number}, Amtsgericht ${court}`,
      name: c.name,
      tradeNames: [...new Set(former)],
      companyType: null,
      status: c.deletedFlag ? "Deleted" : "Registered",
      url: `${UR}/en/search/register-information?companyEuid=${encodeURIComponent(c.euid)}`,
      address: [c.location, c.state?.name].filter(Boolean).join(", ") || null,
      addressParts: null,
      euid: c.euid,
      people: [],
    };
  });
}

// ARES (Czech register of economic subjects); directors from its public
// register (veřejný rejstřík) endpoint.
const ARES = "https://ares.gov.cz/ekonomicke-subjekty-v-be/rest";
async function cz(name, { onlyNames = null } = {}) {
  const d = await (await get(`${ARES}/ekonomicke-subjekty/vyhledat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ obchodniJmeno: name, pocet: 10 }) })).json();
  const out = [];
  for (const s of d.ekonomickeSubjekty || []) {
    let people = [];
    let status = s.datumZaniku ? "Dissolved" : "Registered";
    if ((!onlyNames || onlyNames(s.obchodniJmeno)) && s.seznamRegistraci?.stavZdrojeVr === "AKTIVNI") {
      try {
        const vr = (await (await get(`${ARES}/ekonomicke-subjekty-vr/${s.ico}`)).json()).zaznamy?.[0];
        for (const o of vr?.statutarniOrgany || [])
          for (const c of o.clenoveOrganu || [])
            if (!c.datumVymazu && c.fyzickaOsoba)
              people.push({ name: titleCase(`${c.fyzickaOsoba.jmeno} ${c.fyzickaOsoba.prijmeni}`), role: c.nazevAngazma || c.funkce || o.nazevOrganu });
        people = people.filter((p, i, a) => a.findIndex((q) => q.name === p.name) === i);
      } catch {
        /* no public-register record */
      }
    }
    const a = s.sidlo || {};
    const street = [a.nazevUlice || a.nazevCastiObce, [a.cisloDomovni, a.cisloOrientacni].filter(Boolean).join("/")].filter(Boolean).join(" ") || null;
    out.push({
      register: "ARES (Czech business register)",
      sourceType: "business-register",
      jurisdictionName: "Czechia",
      id: s.ico,
      label: `IČO ${s.ico}`,
      name: s.obchodniJmeno,
      status,
      url: `https://ares.gov.cz/ekonomicke-subjekty?ico=${s.ico}`,
      address: a.textovaAdresa || null,
      addressParts: street && { street, city: a.nazevObce || null, postalCode: a.psc ? String(a.psc).replace(/^(\d{3})(\d{2})$/, "$1 $2") : null },
      people,
    });
  }
  return out;
}

// RPO (Slovak register of legal entities, Statistical Office API).
const RPO = "https://api.statistics.sk/rpo/v1";
async function sk(name, { onlyNames = null } = {}) {
  // the name search only matches without the legal form ("s.r.o.", "a.s.")
  const q = name.replace(/,?\s*\b(s\.?\s?r\.?\s?o|a\.?\s?s|k\.?\s?s|v\.?\s?o\.?\s?s)\.?$/i, "").trim();
  const d = await (await get(`${RPO}/search?fullName=${encodeURIComponent(q)}`)).json();
  const current = (list) => (list || []).filter((x) => !x.validTo).slice(-1)[0] || (list || []).slice(-1)[0];
  const out = [];
  const hits = (d.results || []).filter((r) => !onlyNames || onlyNames(current(r.fullNames)?.value));
  for (const r of hits.slice(0, 5)) {
    const nm = current(r.fullNames)?.value;
    let people = [];
    let detail = r;
    try {
      detail = await (await get(`${RPO}/entity/${r.id}?showHistoricalData=false`)).json();
      people = (detail.statutoryBodies || [])
        .filter((b) => !b.validTo && b.personName)
        .map((b) => ({ name: [...(b.personName.givenNames || []), ...(b.personName.familyNames || [])].join(" "), role: b.stakeholderType?.value }));
    } catch (err) {
      if (process.env.DEBUG_REGISTERS) console.error(err);
      /* summary only */
    }
    const ico = current(r.identifiers)?.value;
    const a = current(detail.addresses) || {};
    const street = [a.street || a.municipality?.value, a.buildingNumber].filter(Boolean).join(" ") || null;
    const reg = detail.sourceRegister || {};
    out.push({
      register: "RPO (Slovak register of legal entities)",
      sourceType: "business-register",
      jurisdictionName: "Slovakia",
      id: ico,
      label: `IČO ${ico}`,
      name: nm,
      tradeNames: (r.fullNames || []).map((n) => n.value),
      companyType: current(detail.legalForms)?.value?.value || null,
      status: detail.termination ? "Dissolved" : "Registered",
      url: `https://www.orsr.sk/hladaj_ico.asp?ICO=${ico}&SID=0`,
      address: [street, [(a.postalCodes || [])[0], a.municipality?.value].filter(Boolean).join(" ")].filter(Boolean).join(", ") || null,
      addressParts: street && { street, city: a.municipality?.value || null, postalCode: (a.postalCodes || [])[0] || null },
      registerEntry: [current(reg.registrationOffices)?.value, current(reg.registrationNumbers)?.value].filter(Boolean).join(", ") || null,
      people,
    });
  }
  return out;
}

// PRH / YTJ open data (Finnish Trade Register).
async function fi(name) {
  const d = await (await get(`https://avoindata.prh.fi/opendata-ytj-api/v3/companies?name=${encodeURIComponent(name)}`)).json();
  const en = (descs) => (descs || []).find((x) => x.languageCode === "3")?.description || (descs || [])[0]?.description;
  return (d.companies || []).slice(0, 10).map((c) => {
    const names = (c.names || []).filter((n) => !n.endDate);
    const a = (c.addresses || []).find((x) => x.type === 1) || (c.addresses || [])[0] || {};
    const city = a.postOffices?.find((p) => p.languageCode === "1")?.city;
    const street = [a.street, [a.buildingNumber, a.entrance, a.apartmentNumber].filter(Boolean).join(" ")].filter(Boolean).join(" ") || null;
    return {
      register: "PRH (Finnish Trade Register)",
      sourceType: "business-register",
      jurisdictionName: "Finland",
      id: c.businessId.value,
      label: `Business ID ${c.businessId.value}`,
      name: (names.find((n) => n.type === "1") || names[0] || {}).name,
      tradeNames: names.map((n) => n.name),
      companyType: en(c.companyForms?.[0]?.descriptions) || null,
      status: c.endDate || c.status === "3" ? "Dissolved" : "Registered",
      url: `https://tietopalvelu.ytj.fi/yritys/${c.businessId.value}`,
      address: [street, [a.postCode, city ? titleCase(city) : null].filter(Boolean).join(" ")].filter(Boolean).join(", ") || null,
      addressParts: street && { street, city: city ? titleCase(city) : null, postalCode: a.postCode || null },
      people: [],
    };
  });
}

// KBO/BCE (Belgian Crossroads Bank for Enterprises) public search; the
// company page lists directors and their permanent representatives.
const KBO = "https://kbopub.economie.fgov.be/kbopub";
const kboText = (h) => T(h.replace(/&nbsp;/g, " ").replace(/<br\s*\/?>/g, " | "));
async function kboDetail(nr) {
  const h = await (await get(`${KBO}/toonondernemingps.html?ondernemingsnummer=${nr}&lang=en`)).text();
  const t = kboText(h);
  const field = (label, stop) => (t.match(new RegExp(`${label}:\\s*(.*?)\\s*(?:${stop})`)) || [])[1]?.replace(/\s*\|\s*/g, " ").trim() || null;
  const people = [];
  // natural persons only: "Director SURNAME , First" and "Permanent representative SURNAME , First (0505.716.230)"
  for (const m of t.matchAll(/(Director|Manager|Permanent representative|Person in charge of daily management)\s+([A-ZÀ-Ýa-zà-ÿ' -]+?)\s*,\s*([A-ZÀ-Ýa-zà-ÿ' -]+?)\s*(?:\(\d|Since)/g))
    people.push({ name: titleCase(`${m[3]} ${m[2]}`), role: m[1] });
  return {
    name: field("Name", "Name in |Since"),
    status: field("Status", "Legal situation"),
    companyType: field("Legal form", "Since"),
    address: field("Registered seat's address", "Since"),
    people,
  };
}
async function be(name, { onlyNames = null, id = null } = {}) {
  if (id) {
    const nr = String(id).replace(/\D/g, "").padStart(10, "0");
    const d = await kboDetail(nr);
    if (!d.name) return [];
    const fmt = nr.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1.$2.$3");
    return [{ register: "KBO/BCE (Belgian Crossroads Bank for Enterprises)", sourceType: "business-register", jurisdictionName: "Belgium", id: nr, label: `Enterprise no. ${fmt}`, url: `${KBO}/toonondernemingps.html?ondernemingsnummer=${nr}&lang=en`, how: "id-from-site", ...d }];
  }
  // the phonetic search misses names that include the legal form
  const word = name.replace(/,?\s*\b(b\.?v\.?b\.?a|b\.?v|n\.?v|s\.?r\.?l|s\.?a|comm\.?v|v\.?o\.?f)\.?$/i, "").trim();
  const q = new URLSearchParams({ searchWord: word, _oudeBenaming: "on", pstcdeNPRP: "", postgemeente1: "", ondNP: "true", _ondNP: "on", ondRP: "true", _ondRP: "on", rechtsvormFonetic: "ALL", _vest: "on", filterEnkelActieve: "true", _filterEnkelActieve: "on", actionNPRP: "Zoek", lang: "en" });
  const h = await (await get(`${KBO}/zoeknaamfonetischform.html?${q}`)).text();
  const seen = new Map();
  for (const row of h.split(/<tr class="(?:odd|even)">/).slice(1)) {
    const nr = (row.match(/ondernemingsnummer=(\d{10})/) || [])[1];
    const nm = T((row.match(/class="benaming">([\s\S]*?)<\/td>/) || [])[1]);
    if (nr && !seen.has(nr)) seen.set(nr, nm);
  }
  const out = [];
  for (const [nr, nm] of [...seen].slice(0, 10)) {
    const fmt = nr.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1.$2.$3");
    const rec = { register: "KBO/BCE (Belgian Crossroads Bank for Enterprises)", sourceType: "business-register", jurisdictionName: "Belgium", id: nr, label: `Enterprise no. ${fmt}`, name: nm, url: `${KBO}/toonondernemingps.html?ondernemingsnummer=${nr}&lang=en`, people: [] };
    if (!onlyNames || onlyNames(nm)) {
      try {
        const d = await kboDetail(nr);
        Object.assign(rec, { name: d.name || nm, tradeNames: [nm], status: d.status, companyType: d.companyType, address: d.address, people: d.people });
      } catch {
        /* search row only */
      }
    }
    out.push(rec);
  }
  return out;
}

// KRS (Polish National Court Register) API: lookup by KRS number only (no
// name search), so the number has to come from the company's site, where
// Polish companies must publish it. Board members' names are masked.
async function pl(_name, { id } = {}) {
  if (!id) return [];
  const nr = String(id).replace(/\D/g, "").padStart(10, "0");
  for (const rejestr of ["P", "S"]) {
    let d;
    try {
      d = (await (await get(`https://api-krs.ms.gov.pl/api/krs/OdpisAktualny/${nr}?rejestr=${rejestr}&format=json`)).json()).odpis;
    } catch {
      continue;
    }
    const p = d.dane.dzial1.danePodmiotu;
    const a = d.dane.dzial1.siedzibaIAdres?.adres || {};
    const street = [a.ulica, [a.nrDomu, a.nrLokalu].filter(Boolean).join("/")].filter(Boolean).join(" ") || null;
    return [
      {
        register: "KRS (Polish National Court Register)",
        sourceType: "business-register",
        jurisdictionName: "Poland",
        id: nr,
        label: `KRS ${nr}`,
        name: p.nazwa,
        companyType: p.formaPrawna ? titleCase(p.formaPrawna) : null,
        status: "Registered",
        how: "id-from-site",
        url: `https://api-krs.ms.gov.pl/api/krs/OdpisAktualny/${nr}?rejestr=${rejestr}&format=json`,
        address: [street, [a.kodPocztowy, a.miejscowosc ? titleCase(a.miejscowosc) : null].filter(Boolean).join(" ")].filter(Boolean).join(", ") || null,
        addressParts: street && { street: titleCase(street), city: a.miejscowosc ? titleCase(a.miejscowosc) : null, postalCode: a.kodPocztowy || null },
        nip: p.identyfikatory?.nip,
        regon: p.identyfikatory?.regon,
        people: [],
      },
    ];
  }
  return [];
}

// SECP (Securities and Exchange Commission of Pakistan) company name search.
// A plain form post; gives name, status, registry office (CRO), registration
// number and date. No addresses or directors without an eServices login.
const SECP = "https://eservices.secp.gov.pk/eServices";
async function pk(name) {
  const body = new URLSearchParams({ request_id: "SEARCH_NAME", requesterProcess: "", searchName: name.toUpperCase(), searchOption: "Including Exact String" });
  const h = await (await get(`${SECP}/ControllerServlet`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body })).text();
  const out = [];
  for (const row of h.split(/<tr[^>]*>/i).slice(1)) {
    // the result table leaves some <TD>s unclosed, so split on the opening tags
    const cells = row.split(/<td[^>]*>/i).slice(1).map((c) => T(c.replace(/<\/td>[\s\S]*$/i, "").replace(/&nbsp;/g, " ")));
    if (cells.length < 6 || !/^\d+$/.test(cells[0]) || !/^\d{5,}$/.test(cells[4])) continue;
    const [, nm, status, cro, regNo, regDate] = cells;
    out.push({
      register: "SECP (Securities and Exchange Commission of Pakistan)",
      sourceType: "business-register",
      jurisdictionName: "Pakistan",
      id: regNo,
      label: `SECP registration no. ${regNo}`,
      name: nm,
      companyType: /SMC-PRIVATE/i.test(nm) ? "Single-member private limited company" : /PRIVATE|PVT/i.test(nm) ? "Private limited company" : null,
      status,
      url: `${SECP}/NameSearch.jsp`,
      address: cro ? `${cro.replace(/^CRO /, "")} (registry office)` : null,
      registrationDate: regDate.split(" ")[0],
      people: [],
    });
  }
  return out;
}

// India: the official MCA portal sits behind a captcha, so this uses
// Falconebiz, a free mirror of the MCA company master data (CIN/LLPIN,
// status, RoC, incorporation date, registered address, directors with DINs).
// Its search needs a session cookie and ser_len = the length of the term.
const FB = "https://www.falconebiz.com";
const FB_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";
async function inMca(name, { onlyNames = null, maxDetails = 3 } = {}) {
  const home = await get(`${FB}/company`, { headers: { "User-Agent": FB_UA } });
  const cookie = (home.headers.getSetCookie?.() || []).map((c) => c.split(";")[0]).join("; ");
  const term = name.slice(0, 60);
  const hits = await (
    await get(`${FB}/company/models/search-company.php`, {
      method: "POST",
      headers: { "User-Agent": FB_UA, "Content-Type": "application/x-www-form-urlencoded", "X-Requested-With": "XMLHttpRequest", Referer: `${FB}/company`, Origin: FB, ...(cookie && { Cookie: cookie }) },
      body: new URLSearchParams({ search: term, ser_len: String(term.length) }),
    })
  ).json();
  const out = [];
  let fetched = 0;
  for (const h of (hits || []).filter((x) => x.value && x.path)) {
    const rec = {
      register: "MCA company master data (via Falconebiz)",
      sourceType: "business-register",
      jurisdictionName: "India",
      id: h.value,
      label: `${/^[A-Z]{3}-\d{4}$/.test(h.value) ? "LLPIN" : "CIN"} ${h.value}`,
      name: h.label,
      url: `${FB}/${h.path}`,
      people: [],
    };
    if (fetched < maxDetails && (!onlyNames || onlyNames(h.label))) {
      fetched++;
      try {
        const html = await (await get(rec.url, { headers: { "User-Agent": FB_UA, ...(cookie && { Cookie: cookie }) } })).text();
        // after a few dozen lookups Falconebiz shows a captcha instead of the company
        if (/SOLVE CAPTCHA TO PROCEED/i.test(html)) throw new RegisterRateLimited("Falconebiz is showing a captcha (rate limit); try again later");
        const t = T(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<sup>[^<]*<\/sup>/g, "").replace(/<[^>]+>/g, " | ")).replace(/(\s*\|\s*)+/g, " | ");
        const field = (label) => (t.match(new RegExp(`\\| ${label} \\| ([^|]+)`)) || [])[1]?.trim() || null;
        rec.status = field("Company Status") || field("LLP Status");
        rec.roc = field("RoC");
        rec.incorporated = field("Date of Incorporation");
        rec.companyType = [field("Class of company"), field("Company Category")].filter(Boolean).join(", ") || null;
        const addr = (t.match(/\| Address \| ([^|]+)\|\s*(\d{6})?/) || []);
        rec.address = addr[1] ? `${addr[1].replace(/,\s*$/, "").trim()}${addr[2] ? ` ${addr[2]}` : ""}` : null;
        for (const m of html.matchAll(/data-label="Name"><strong><a[^>]*>([^<]+)<\/a>[\s\S]*?data-label="Designation">([^<]+)</g))
          rec.people.push({ name: titleCase(m[1].trim()), role: m[2].trim() });
      } catch (err) {
        if (err instanceof RegisterRateLimited) throw err;
        /* search row only */
      }
    }
    out.push(rec);
  }
  return out;
}

async function chZefix(name) {
  const d = await (
    await get("https://www.zefix.ch/ZefixREST/api/v1/firm/search.json", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, languageKey: "en", maxEntries: 5 }),
    })
  ).json();
  return (d.list || []).map((r) => ({
    register: "Zefix (Swiss commercial register)",
    sourceType: "business-register",
    id: r.uidFormatted,
    label: `UID ${r.uidFormatted}`,
    name: r.name,
    status: r.status,
    url: r.cantonalExcerptWeb || `https://www.zefix.ch/en/search/entity/list/firm/${r.ehraid}`,
    address: r.legalSeat,
    people: [],
  }));
}

async function au(name) {
  const html = await (await get(`https://abr.business.gov.au/Search/ResultsActive?SearchText=${encodeURIComponent(name)}`)).text();
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)]
    .map((m) => [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => T(c[1])))
    .filter((c) => c.length >= 4 && /^\d{2} \d{3} \d{3} \d{3}/.test(c[0]));
  return rows.slice(0, 5).map((c) => {
    const abn = c[0].match(/^(\d{2} \d{3} \d{3} \d{3})/)[1];
    return {
      register: "ABN Lookup (Australian Business Register)",
      sourceType: "business-register",
      id: abn,
      label: `ABN ${abn}`,
      name: c[1],
      status: c[0].replace(abn, "").trim(),
      url: `https://abr.business.gov.au/ABN/View/${abn.replace(/ /g, "")}`,
      address: c[3],
      people: [],
    };
  });
}

async function br(_name, { id } = {}) {
  if (!id) throw new Error("BR needs a CNPJ (--id)");
  const cnpj = id.replace(/\D/g, "");
  const r = await (await get(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`)).json();
  const f = cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  return [
    {
      register: "Receita Federal CNPJ (via BrasilAPI)",
      sourceType: "business-register",
      id: f,
      label: `CNPJ ${f}`,
      name: r.razao_social,
      tradeName: r.nome_fantasia,
      status: r.descricao_situacao_cadastral,
      url: `https://brasilapi.com.br/api/cnpj/v1/${cnpj}`,
      address: [r.descricao_tipo_de_logradouro, r.logradouro, r.numero, r.complemento, r.bairro, r.municipio, r.uf, r.cep].filter(Boolean).join(" "),
      addressParts: { street: [r.descricao_tipo_de_logradouro, r.logradouro, r.numero, r.complemento].filter(Boolean).join(" "), city: titleCase(r.municipio), region: r.uf, postalCode: r.cep && r.cep.replace(/^(\d{5})(\d{3})$/, "$1-$2") },
      people: (r.qsa || []).map((s) => ({ name: titleCase(s.nome_socio), role: s.qualificacao_socio })),
    },
  ];
}

// OpenCorporates fallback. country "US" searches all US state registers.
// Anonymous use is rate-limited (it starts answering 429 after a few dozen
// requests), so requests are spaced out and a 429 is surfaced as
// OpenCorporatesRateLimited for callers to stop and try again another day.
class RegisterRateLimited extends Error {}
class OpenCorporatesRateLimited extends Error {}
let lastOC = 0;
const OC_GAP_MS = 6000;
async function ocGet(url) {
  const wait = OC_GAP_MS - (Date.now() - lastOC);
  if (wait > 0) await sleep(wait);
  lastOC = Date.now();
  const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) });
  if (res.status === 429) throw new OpenCorporatesRateLimited(`OpenCorporates rate limit (429) on ${url}`);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

// details: fetch each hit's page (status, company type, agent, address,
// branch/home relationship). onlyNames: only fetch details for hits whose
// name passes this predicate (saves requests).
async function opencorporates(cc, name, { details = true, onlyNames = null, maxDetails = 8 } = {}) {
  const c = cc.toLowerCase();
  const url =
    c === "us"
      ? `https://opencorporates.com/companies?q=${encodeURIComponent(name)}&country_code=us`
      : `https://opencorporates.com/companies/${c}?q=${encodeURIComponent(name)}`;
  const html = await ocGet(url);
  // <a class="company_search_result branch active" href="/companies/us_nj/0100922138"
  //    title="More Free And Open Company Data On NAME (New Jersey (US), 0100922138)">NAME</a>
  // A "branch" class marks a foreign registration (registered to trade outside its home jurisdiction).
  const hits = [...html.matchAll(/class="company_search_result([^"]*)" href="(\/companies\/([a-z_]+)\/([^"]+))"[^>]*title="[^"]*\(([^()]*(?:\([^()]*\))?), [^,()]+\)"[^>]*>([^<]+)</g)]
    .map(([, cls, path, jurisdiction, number, jurisdictionName, hitName]) => ({ cls, path, jurisdiction, number, jurisdictionName, hitName }))
    // home registrations first, so they get the detail lookups
    .sort((a, b) => /branch/.test(a.cls) - /branch/.test(b.cls));
  const out = [];
  let fetched = 0;
  for (const { cls, path, jurisdiction, number, jurisdictionName, hitName } of hits) {
    const rec = {
      register: `OpenCorporates (${T(jurisdictionName)})`,
      sourceType: "opencorporates",
      id: decodeURIComponent(number),
      label: `${T(jurisdictionName)} company no. ${decodeURIComponent(number)} (OpenCorporates)`,
      jurisdiction,
      jurisdictionName: T(jurisdictionName),
      name: T(hitName),
      url: `https://opencorporates.com${path}`,
      kind: /branch/.test(cls) ? "foreign" : "domestic",
      status: /inactive/.test(cls) ? "Inactive" : /active/.test(cls) ? "Active" : null,
      people: [],
    };
    if (details && fetched < maxDetails && (!onlyNames || onlyNames(rec.name))) {
      fetched++;
      const raw = await ocGet(rec.url);
      const page = raw.replace(/<[^>]+>/g, "\n").split("\n").map((l) => T(l)).filter(Boolean);
      const LABELS = /^(Company Number|Status|Incorporation Date|Company Type|Jurisdiction|Agent Name|Agent Address|Directors \/ Officers|Registered Address|Data source|Dissolution Date|Branch|Industry Codes|Previous Names|Contact|Twitter|Officers|Log in|Home Company|Inactive Directors)/;
      const after = (label, n = 4) => {
        const i = page.indexOf(label);
        if (i < 0) return null;
        const vals = [];
        for (const l of page.slice(i + 1, i + 1 + n)) {
          if (LABELS.test(l) && LABELS.exec(l)[0] === l) break; // a field label, not a value starting with one
          if (/^(Data source and freshness|Last update from source|Last change recorded|Inactive Directors)/.test(l)) break; // provenance box
          vals.push(l);
        }
        return vals.filter((v) => v !== "--" && !/please log in/i.test(v)).join(", ") || null;
      };
      rec.status = after("Status", 1) || rec.status;
      rec.companyType = after("Company Type", 1);
      rec.address = after("Registered Address");
      if (rec.address && /\[\{:|=>/.test(rec.address)) rec.address = null; // raw Ruby hash from some CZ/SK records
      rec.agent = after("Agent Name", 1);
      rec.agentAddress = after("Agent Address");
      const branch = after("Branch", 2);
      if ((branch && /branch|foreign/i.test(branch)) || /foreign/i.test(rec.companyType || "")) rec.kind = "foreign";
      const home = raw.match(/Branch[\s\S]{0,600}?href="(\/companies\/[a-z_]+\/[^"]+)"/);
      if (home && rec.kind === "foreign") rec.homeCompanyUrl = `https://opencorporates.com${home[1]}`;
    }
    out.push(rec);
  }
  return out;
}

const ADAPTERS = { GB: gb, FR: fr, IL: il, EE: ee, NO: no, SG: sg, LV: lv, DK: dk, NL: nl, DE: de, CZ: cz, SK: sk, FI: fi, BE: be, PL: pl, PK: pk, IN: inMca, CH: chZefix, AU: au, BR: br };

async function lookup(countryCode, name, opts = {}) {
  const cc = (countryCode || "").toUpperCase();
  if (ADAPTERS[cc]) return ADAPTERS[cc](name, opts);
  return opencorporates(cc, name, opts);
}

// One cheap request to see whether OpenCorporates is currently blocking us.
async function openCorporatesAvailable() {
  try {
    // the homepage isn't rate-limited, only search is, so probe a search
    const res = await fetch("https://opencorporates.com/companies?q=opencorporates", { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) });
    lastOC = Date.now();
    return res.status !== 429;
  } catch {
    return false;
  }
}

module.exports = { lookup, opencorporates, openCorporatesAvailable, ADAPTERS, OpenCorporatesRateLimited, RegisterRateLimited };

if (require.main === module) {
  const [cc, ...rest] = process.argv.slice(2);
  const idx = rest.indexOf("--id");
  const id = idx > -1 ? rest[idx + 1] : undefined;
  const name = (idx > -1 ? rest.filter((_, i) => i !== idx && i !== idx + 1) : rest).join(" ");
  if (!cc) {
    console.log('usage: registers.js <COUNTRY> "<company name>" [--id <number>]');
    process.exit(1);
  }
  lookup(cc, name, { id })
    .then((records) => {
      if (!records.length) console.log("no results");
      for (const r of records) {
        console.log(`${r.name} | ${r.register} | ${r.label || r.id} | ${r.status ?? ""}${r.kind ? ` | ${r.kind}` : ""}${r.companyType ? ` | ${r.companyType}` : ""}\n  ${r.url}\n  address: ${r.address ?? "?"}${r.agent ? `\n  registered agent: ${r.agent}` : ""}`);
        for (const p of r.people) console.log(`   - ${p.name} [${p.role ?? ""}]${p.residence ? ` residence=${p.residence}` : ""}`);
      }
    })
    .catch((e) => {
      console.error(e.message);
      process.exit(1);
    });
}
