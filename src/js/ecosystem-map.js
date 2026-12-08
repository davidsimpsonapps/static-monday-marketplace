// Bubble map of businesses by country on /ecosystem/.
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

  // One size scale across all three views, so switching views compares like with like.
  const maxCount = Math.max(1, ...Object.values(data.views).flatMap((v) => v.countries.map((c) => c.businesses)));
  const radius = (n) => Math.max(3, MAX_RADIUS * Math.sqrt(n / maxCount));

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
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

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
    const view = data.views[viewKey];
    title.textContent = `${view.label}: businesses by country`;
    bubbles.replaceChildren();
    // Largest first, so small bubbles sit on top and stay hoverable.
    const placed = view.countries.filter((c) => c.latlng).sort((a, b) => b.businesses - a.businesses);
    for (const c of placed) {
      const [x, y] = projection([c.latlng[1], c.latlng[0]]);
      const circle = el(
        "circle",
        {
          cx: x.toFixed(1),
          cy: y.toFixed(1),
          r: radius(c.businesses).toFixed(1),
          fill: ACCENT,
          "fill-opacity": "0.75",
          stroke: "#fff",
          "stroke-width": "1.5",
          tabindex: "0",
          "aria-label": `${c.name}: ${plural(c.businesses, "business", "businesses")}`,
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
  }

  // Size legend.
  const legend = root.querySelector("[data-map-legend]");
  if (legend) {
    const steps = [1, Math.round(maxCount / 4), maxCount].filter((n, i, a) => n > 0 && a.indexOf(n) === i);
    const lsvg = el("svg", { width: 2 * MAX_RADIUS * steps.length + 40, height: 2 * MAX_RADIUS + 18, "aria-hidden": "true" });
    let x = 4;
    for (const n of steps) {
      const r = radius(n);
      el("circle", { cx: x + r, cy: 2 * MAX_RADIUS - r, r, fill: ACCENT, "fill-opacity": "0.75", stroke: "#fff", "stroke-width": 1.5 }, lsvg);
      const label = el("text", { x: x + r, y: 2 * MAX_RADIUS + 14, "text-anchor": "middle", "font-size": 11, fill: "#4b5563" }, lsvg);
      label.textContent = n;
      x += 2 * r + 24;
    }
    legend.appendChild(lsvg);
  }

  root.querySelectorAll("[data-map-view]").forEach((button) =>
    button.addEventListener("click", () => draw(button.dataset.mapView)),
  );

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
