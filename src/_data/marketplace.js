const EleventyFetch = require("@11ty/eleventy-fetch");

const { vendorBlockList } = require('./data-filters');


// Format as YYYY-MM-DD
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Load the installs snapshot for `date`. Snapshots are written by a daily job
// that occasionally misses a day, so fall back to the nearest earlier snapshot
// (up to `maxDaysBack` days) instead of failing the build; {} if none exists.
function loadInstallsSnapshot(date, maxDaysBack = 7) {
  for (let back = 0; back <= maxDaysBack; back++) {
    const d = new Date(date);
    d.setDate(d.getDate() - back);
    try {
      const snapshot = require(`../archive/json/installs/apps/historical/${formatDate(d)}.json`);
      if (back) console.warn(`No installs snapshot for ${formatDate(date)}; using ${formatDate(d)}`);
      return snapshot;
    } catch (e) {
      if (e.code !== 'MODULE_NOT_FOUND') throw e;
    }
  }
  console.warn(`No installs snapshot within ${maxDaysBack} days before ${formatDate(date)}`);
  return {};
}

function getHistoricalInstalls() {
      // ****** START: Get the installs data
    // Get current date
    const today = new Date();
    const sevenDaysAgo  = new Date(today); sevenDaysAgo.setDate(today.getDate() - 7);
    const thirtyDaysAgo = new Date(today); thirtyDaysAgo.setDate(today.getDate() - 30);
    const ninetyDaysAgo = new Date(today); ninetyDaysAgo.setDate(today.getDate() - 90);
    const oneYearAgo    = new Date(today); oneYearAgo.setDate(today.getDate() - 365);

    const allInstallsToday        = require('./json/installs/apps/installs.json');
    const allInstallsSevenDaysAgo = loadInstallsSnapshot(sevenDaysAgo);
    const allInstallsThirtyAgo    = loadInstallsSnapshot(thirtyDaysAgo);
    const allInstallsNinetyAgo    = loadInstallsSnapshot(ninetyDaysAgo);
    // const allInstallsOneYearAgo   = require(`../archive/json/installs/apps/historical/${formatDate(oneYearAgo)}.json`);


    return { allInstallsToday, allInstallsSevenDaysAgo, allInstallsThirtyAgo, allInstallsNinetyAgo, /*allInstallsOneYearAgo*/ };
}

function getInstallsDelta(app, { allInstallsToday, allInstallsSevenDaysAgo, allInstallsThirtyAgo, allInstallsNinetyAgo, allInstallsOneYearAgo }) {
  let installsDelta = {};

  const installsToday = parseInt(allInstallsToday[app.app_id]) ?? null;
  const installsSevenDaysAgo = parseInt(allInstallsSevenDaysAgo[app.app_id]) ?? null;
  const installsThirtyAgo = parseInt(allInstallsThirtyAgo[app.app_id]) ?? null;
  const installsNinetyAgo = parseInt(allInstallsNinetyAgo[app.app_id]) ?? null;  
  // const installsOneYearAgo = parseInt(allInstallsOneYearAgo[app.app_id]) ?? null;  
  console.log(app.name, {installsToday, installsSevenDaysAgo, installsThirtyAgo, installsNinetyAgo, /*installsOneYearAgo*/});

  installsDelta.totalInstalls = installsToday;

  if (installsToday && installsSevenDaysAgo){
    installsDelta.sevenDays = installsToday - installsSevenDaysAgo;
  }
  if (installsToday && installsThirtyAgo){
    installsDelta.thirtyDays = installsToday - installsThirtyAgo;
  }
  if (installsToday && installsNinetyAgo) {
    installsDelta.ninetyDays = installsToday - installsNinetyAgo;
  }
  // if (installsToday && installsOneYearAgo) {
  //   installsDelta.oneYear = installsToday - installsOneYearAgo
  // }
  return installsDelta;
}

module.exports = async function() {
  try {
    const data = await EleventyFetch('https://cdn.monday.com/public_marketplace_apps', { duration: "1d", type: "json" });
    const apps =  data.marketplace_apps.filter(app => !vendorBlockList.includes(app.marketplace_developer_id));

    const historicalInstalls = getHistoricalInstalls();
    console.log('Installs data:', historicalInstalls);


    // Add "Trending this week" into the `marketplace_category_ids`
    const dataTrendingThisWeek = await EleventyFetch('https://monday.com/bigbrain-data-api/feature/dynamic/external/public/cross-tenant?featureName=app_marketplace_trending_this_week&version=&startTime=&endTime=&filters=%7B%22account_id%22%3A%22-1%22%7D&metrics=%5B%5D', { duration: "1d", type: "json" });
    const topAppsRaw = dataTrendingThisWeek?.data?.[0]?.top_apps ?? '[]';
    let trendingAppIds = [];
    try {
      trendingAppIds = typeof topAppsRaw === 'string'
        ? JSON.parse(topAppsRaw)
        : (Array.isArray(topAppsRaw) ? topAppsRaw : []);
    } catch (e) {
      trendingAppIds = [];
    }

    apps.forEach(app => {
      // Add "Trending this week" into the `marketplace_category_ids`
      if (trendingAppIds.includes(app.id)) {
        console.log(`"${app.name}" is featured this week`);
        app.marketplace_category_ids.push(10000004);//
      }
      // Add historical installs
      app.installsDelta = getInstallsDelta(app, historicalInstalls) ?? {};
    });
    
    return apps;
    
  } catch (error) {
    console.error('Error fetching marketplace apps:', error);
    return [];
  }
}; 