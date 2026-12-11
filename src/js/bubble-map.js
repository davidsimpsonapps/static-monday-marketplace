// Bubble maps for the /ecosystem/footprint/ page: one per [data-bubble-map]
// element, each with its data in a child <script type="application/json">.
//
// Data: { map: "world" | "us", rows: [{ name, latlng?, businesses, installs }] }
// World rows carry [lat, lng]; US rows are placed at the centre of the state
// with that name in the us-atlas file.
//
// Expects d3-array, d3-geo and topojson-client (UMD builds, loaded by the page).
(function () {
  if (!window.d3 || !window.topojson) return;

  const ACCENT = "#5559df";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const ATLAS = {
    world: { url: "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json", object: "countries", width: 960, height: 470 },
    us: { url: "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json", object: "states", width: 960, height: 560 },
  };
  const MAX_RADIUS = 30;
  const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const MEASURES = {
    businesses: { unit: (n) => plural(n, "business", "businesses"), format: (n) => String(n) },
    installs: { unit: (n) => `${n.toLocaleString()} installs`, format: (n) => compact.format(n) },
  };

  const el = (name, attrs = {}, parent) => {
    const node = document.createElementNS(SVG_NS, name);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  };

  // One atlas fetch per URL, shared between maps.
  const atlases = {};
  const loadAtlas = (url) => (atlases[url] ||= fetch(url).then((res) => res.json()));

  function setup(root) {
    const dataEl = root.querySelector("script[type='application/json']");
    if (!dataEl) return;
    const data = JSON.parse(dataEl.textContent);
    const atlas = ATLAS[data.map];
    const { width, height } = atlas;
    const projection =
      data.map === "us"
        ? d3.geoAlbersUsa().fitExtent([[4, 4], [width - 4, height - 4]], { type: "Sphere" })
        : d3.geoNaturalEarth1().fitExtent([[4, 4], [width - 4, height - 4]], { type: "Sphere" });
    const geoPath = d3.geoPath(projection);

    const maxOf = (m) => Math.max(1, ...data.rows.map((r) => r[m] || 0));
    const maxCount = { businesses: maxOf("businesses"), installs: maxOf("installs") };
    const radius = (n, m) => Math.max(3, MAX_RADIUS * Math.sqrt(n / maxCount[m]));
    let measure = "businesses";

    const svg = el("svg", { viewBox: `0 0 ${width} ${height}`, class: "w-full h-auto block", role: "img" });
    const title = el("title", {}, svg);
    if (data.map === "world") el("path", { d: geoPath({ type: "Sphere" }), fill: "#f8fafc", stroke: "#e5e7eb" }, svg);
    const land = el("g", {}, svg);
    const bubbles = el("g", {}, svg);
    root.querySelector("[data-map-canvas]").appendChild(svg);

    const tooltip = root.querySelector("[data-map-tooltip]");
    function showTooltip(event, r) {
      const lines = [`<b>${r.name}</b>`, plural(r.businesses, "business", "businesses")];
      if (r.installs) lines.push(`${r.installs.toLocaleString()} installs`);
      tooltip.innerHTML = lines.join("<br>");
      tooltip.hidden = false;
      const box = root.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      tooltip.style.left = `${Math.min(x + 12, box.width - tooltip.offsetWidth - 4)}px`;
      tooltip.style.top = `${Math.max(0, y - tooltip.offsetHeight - 12)}px`;
    }
    const hideTooltip = () => (tooltip.hidden = true);

    // Screen positions: from latlng, or (US) from the state's shape once the atlas loads.
    const positions = new Map();
    for (const r of data.rows) {
      if (!r.latlng) continue;
      const p = projection([r.latlng[1], r.latlng[0]]);
      if (p) positions.set(r.name, p);
    }

    function draw() {
      title.textContent = `${data.label}: ${measure === "installs" ? "app installs" : "businesses"}`;
      bubbles.replaceChildren();
      const placed = data.rows.filter((r) => positions.has(r.name) && r[measure] > 0).sort((a, b) => b[measure] - a[measure]);
      for (const r of placed) {
        const [x, y] = positions.get(r.name);
        const circle = el(
          "circle",
          {
            cx: x.toFixed(1),
            cy: y.toFixed(1),
            r: radius(r[measure], measure).toFixed(1),
            fill: ACCENT,
            "fill-opacity": "0.75",
            stroke: "#fff",
            "stroke-width": "1.5",
            tabindex: "0",
            "aria-label": `${r.name}: ${MEASURES[measure].unit(r[measure])}`,
          },
          bubbles,
        );
        circle.style.cursor = "pointer";
        circle.addEventListener("mousemove", (e) => showTooltip(e, r));
        circle.addEventListener("mouseleave", hideTooltip);
        circle.addEventListener("focus", () => {
          const b = circle.getBoundingClientRect();
          showTooltip({ clientX: b.left + b.width / 2, clientY: b.top }, r);
        });
        circle.addEventListener("blur", hideTooltip);
      }
      drawLegend();
      root.querySelectorAll("[data-map-caption]").forEach((p) => {
        p.hidden = p.dataset.mapCaption !== measure;
      });
    }

    const legend = root.querySelector("[data-map-legend]");
    function drawLegend() {
      if (!legend) return;
      const max = maxCount[measure];
      const low = measure === "installs" ? Math.round(max / 100) : 1;
      const steps = [low, Math.round(max / 4), max].filter((n, i, a) => n > 0 && a.indexOf(n) === i);
      const lsvg = el("svg", { width: 2 * MAX_RADIUS * steps.length + 40, height: 2 * MAX_RADIUS + 18, "aria-hidden": "true" });
      let x = 16;
      for (const n of steps) {
        const r = radius(n, measure);
        el("circle", { cx: x + r, cy: 2 * MAX_RADIUS - r, r, fill: ACCENT, "fill-opacity": "0.75", stroke: "#fff", "stroke-width": 1.5 }, lsvg);
        const label = el("text", { x: x + r, y: 2 * MAX_RADIUS + 14, "text-anchor": "middle", "font-size": 11, fill: "#4b5563" }, lsvg);
        label.textContent = MEASURES[measure].format(n);
        x += 2 * r + 24;
      }
      legend.replaceChildren(lsvg);
    }

    const measureSwitch = root.querySelector("[data-map-measure-switch]");
    if (measureSwitch) {
      const knob = measureSwitch.querySelector("[data-map-measure-knob]");
      measureSwitch.addEventListener("click", () => {
        measure = measure === "installs" ? "businesses" : "installs";
        const on = measure === "installs";
        measureSwitch.setAttribute("aria-checked", String(on));
        measureSwitch.style.backgroundColor = on ? ACCENT : "";
        knob.classList.toggle("translate-x-0.5", !on);
        knob.classList.toggle("translate-x-[18px]", on);
        draw();
      });
    }

    loadAtlas(atlas.url)
      .then((topo) => {
        const collection = topojson.feature(topo, topo.objects[atlas.object]);
        const shapes = collection.features;
        // Fit the US map to the states themselves (positions are all worked
        // out below, after the fit).
        if (data.map === "us") projection.fitExtent([[4, 4], [width - 4, height - 4]], collection);
        for (const f of shapes) {
          const d = geoPath(f);
          if (d) el("path", { d, fill: "#e5e7eb", stroke: "#fff", "stroke-width": "0.5" }, land);
          const name = f.properties?.name;
          if (data.map === "us" && name && !positions.has(name)) {
            const p = projection(d3.geoCentroid(f));
            if (p) positions.set(name, p);
          }
        }
        if (data.map === "us") draw();
      })
      .catch(() => {
        /* world bubbles still work without the land outline */
      });

    draw();
    root.hidden = false;
  }

  document.querySelectorAll("[data-bubble-map]").forEach(setup);
})();
