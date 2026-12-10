// Bubble map of businesses, or their app installs, by country on /ecosystem/.
//
// Expects d3-array, d3-geo and topojson-client (UMD builds, loaded by the
// page) and the data in <script type="application/json" id="ecosystem-map-data">.
// Bubbles rather than filled countries, so small countries with many
// businesses (Singapore, Hong Kong, Israel) stay visible.
(function () {
  const root = document.getElementById("ecosystem-map");
  const dataEl = document.getElementById("ecosystem-map-data");
  if (!root || !dataEl || !window.d3 || !window.topojson) return;

  const data = JSON.parse(dataEl.textContent);
  const ACCENT = "#5559df";
  const WIDTH = 960;
  const HEIGHT = 470;
  const MAX_RADIUS = 30;
  const SVG_NS = "http://www.w3.org/2000/svg";
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // Bubbles can be sized by the number of businesses or by the installs of
  // their apps. One size scale per measure across all views, so switching
  // views compares like with like.
  const MEASURES = {
    businesses: { unit: (n) => plural(n, "business", "businesses"), format: (n) => String(n) },
    installs: { unit: (n) => `${n.toLocaleString()} installs`, format: (n) => compact.format(n) },
  };
  const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
  const maxOf = (m) => Math.max(1, ...Object.values(data.views).flatMap((v) => v.countries.map((c) => c[m])));
  const maxCount = { businesses: maxOf("businesses"), installs: maxOf("installs") };
  const radius = (n, m) => Math.max(3, MAX_RADIUS * Math.sqrt(n / maxCount[m]));
  let measure = "businesses";
  let currentView = data.initial;

  const projection = d3.geoNaturalEarth1().fitExtent([[4, 4], [WIDTH - 4, HEIGHT - 4]], { type: "Sphere" });
  const geoPath = d3.geoPath(projection);

  const el = (name, attrs = {}, parent) => {
    const node = document.createElementNS(SVG_NS, name);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  };

  const svg = el("svg", {
    viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
    class: "w-full h-auto block",
    role: "img",
  });
  const title = el("title", {}, svg);
  el("path", { d: geoPath({ type: "Sphere" }), fill: "#f8fafc", stroke: "#e5e7eb" }, svg);
  const land = el("g", {}, svg);
  const bubbles = el("g", {}, svg);
  root.querySelector("[data-map-canvas]").appendChild(svg);

  const tooltip = root.querySelector("[data-map-tooltip]");

  function showTooltip(event, c) {
    const lines = [
      `<b>${c.name}</b>`,
      plural(c.businesses, "business", "businesses"),
      `${c.partners} with a partner listing`,
      `${c.developers} publishing apps`,
    ];
    if (c.both) lines.push(`${c.both} both`);
    if (c.installs) lines.push(`${c.installs.toLocaleString()} installs`);
    tooltip.innerHTML = lines.join("<br>");
    tooltip.hidden = false;
    const box = root.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    tooltip.style.left = `${Math.min(x + 12, box.width - tooltip.offsetWidth - 4)}px`;
    tooltip.style.top = `${Math.max(0, y - tooltip.offsetHeight - 12)}px`;
  }
  const hideTooltip = () => (tooltip.hidden = true);

  function draw(viewKey) {
    currentView = viewKey;
    const view = data.views[viewKey];
    title.textContent = `${view.label}: ${measure === "installs" ? "app installs" : "businesses"} by country`;
    bubbles.replaceChildren();
    // Largest first, so small bubbles sit on top and stay hoverable.
    const placed = view.countries.filter((c) => c.latlng && c[measure] > 0).sort((a, b) => b[measure] - a[measure]);
    for (const c of placed) {
      const [x, y] = projection([c.latlng[1], c.latlng[0]]);
      const circle = el(
        "circle",
        {
          cx: x.toFixed(1),
          cy: y.toFixed(1),
          r: radius(c[measure], measure).toFixed(1),
          fill: ACCENT,
          "fill-opacity": "0.75",
          stroke: "#fff",
          "stroke-width": "1.5",
          tabindex: "0",
          "aria-label": `${c.name}: ${MEASURES[measure].unit(c[measure])}`,
        },
        bubbles,
      );
      circle.style.cursor = "pointer";
      circle.addEventListener("mousemove", (e) => showTooltip(e, c));
      circle.addEventListener("mouseleave", hideTooltip);
      circle.addEventListener("focus", () => {
        const r = circle.getBoundingClientRect();
        showTooltip({ clientX: r.left + r.width / 2, clientY: r.top }, c);
      });
      circle.addEventListener("blur", hideTooltip);
    }
    root.querySelectorAll("[data-map-view]").forEach((button) => {
      const active = button.dataset.mapView === viewKey;
      button.setAttribute("aria-pressed", String(active));
      // Same chip style as the Daily topic filter: filled when active.
      button.classList.toggle("bg-gray-900", active);
      button.classList.toggle("border-gray-900", active);
      button.classList.toggle("text-white", active);
      button.classList.toggle("bg-white", !active);
      button.classList.toggle("text-gray-700", !active);
      // Hover styles only on idle chips, so the active chip keeps white text.
      button.classList.toggle("hover:border-gray-400", !active);
      button.classList.toggle("hover:text-gray-900", !active);
    });
    document.querySelectorAll("[data-map-table]").forEach((table) => {
      table.hidden = table.dataset.mapTable !== viewKey;
    });
    root.querySelectorAll("[data-map-note]").forEach((note) => {
      note.hidden = note.dataset.mapNote !== viewKey;
    });
    drawLegend();
    root.querySelectorAll("[data-map-caption]").forEach((p) => {
      p.hidden = p.dataset.mapCaption !== measure;
    });
  }

  // Size legend for the current measure.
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

  root.querySelectorAll("[data-map-view]").forEach((button) =>
    button.addEventListener("click", () => draw(button.dataset.mapView)),
  );
  // Businesses / app installs switch below the map.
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
      draw(currentView);
    });
  }

  fetch(data.atlasUrl)
    .then((res) => res.json())
    .then((world) => {
      const countries = topojson.feature(world, world.objects.countries);
      for (const f of countries.features) el("path", { d: geoPath(f), fill: "#e5e7eb", stroke: "#fff", "stroke-width": "0.5" }, land);
    })
    .catch(() => {
      /* bubbles still work without the land outline */
    });

  draw(data.initial);
  root.hidden = false;
})();
