// Hash router + page renderers for Iceland in Numbers.
// Every page is reached by a link; every control on a page works.

const ROUTES = [
  { hash: "#/", label: "Overview" },
  { hash: "#/population", label: "Population" },
  { hash: "#/energy", label: "Energy & Climate" },
  { hash: "#/economy", label: "Economy" },
  { hash: "#/regions", label: "Regions & Towns" },
  { hash: "#/explorer", label: "Data Explorer" },
  { hash: "#/sources", label: "Sources" },
];

let popYear = 2024;
let tourYear = 2024;
let energyUnit = "pct";
let explorerQuery = "";
let explorerCat = "All";
let selectedRegion = "Capital Region";

function srcLine(source, year) {
  return '<p class="src">Source: ' + esc(source) + (year ? " · " + year : "") + "</p>";
}

function kpiCard(h, spark) {
  return '<article class="kpi"><p class="kpi-label">' + esc(h.label) + "</p>" +
    '<p class="kpi-value">' + esc(h.value) + "</p>" +
    '<p class="kpi-note">' + esc(h.note) + "</p>" +
    (spark || "") +
    '<p class="src">' + esc(h.source) + "</p></article>";
}

// Click a <th data-type> to sort its table's rows. Numbers sort numerically.
function attachSort(table) {
  const heads = table.querySelectorAll("th[data-type]");
  heads.forEach(function (th, col) {
    th.addEventListener("click", function () {
      const body = table.querySelector("tbody");
      const rows = Array.prototype.slice.call(body.querySelectorAll("tr"));
      const type = th.getAttribute("data-type");
      const asc = th.getAttribute("aria-sort") !== "ascending";
      heads.forEach(function (h) { h.removeAttribute("aria-sort"); });
      th.setAttribute("aria-sort", asc ? "ascending" : "descending");
      rows.sort(function (a, b) {
        const av = a.children[col].getAttribute("data-sort") || a.children[col].textContent;
        const bv = b.children[col].getAttribute("data-sort") || b.children[col].textContent;
        if (type === "num") return asc ? av - bv : bv - av;
        return asc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
      });
      rows.forEach(function (r) { body.appendChild(r); });
    });
  });
}

function renderHome() {
  const pop = POPULATION_SERIES.find(function (d) { return d.year === popYear; });
  const tour = TOURISM_SERIES.find(function (d) { return d.year === tourYear; });
  const yearOpts = POPULATION_SERIES.map(function (d) {
    return '<option value="' + d.year + '"' + (d.year === popYear ? " selected" : "") + ">" + d.year + "</option>";
  }).join("");
  const tourOpts = TOURISM_SERIES.map(function (d) {
    return '<option value="' + d.year + '"' + (d.year === tourYear ? " selected" : "") + ">" + d.year + "</option>";
  }).join("");
  return '' +
    '<section class="hero"><p class="eyebrow">National statistics · Iceland</p>' +
    '<h1>One island, measured.</h1>' +
    '<p class="lede">' + esc(SITE_META.intro) + "</p>" +
    '<p class="meta">Figures checked ' + esc(SITE_META.updated) + " · All data on this page names its source and year.</p></section>" +
    '<section class="kpis">' +
    kpiCard(HEADLINES[0], sparkline(POPULATION_SERIES.map(function (d) { return d.value; }), "#6fc3e8")) +
    kpiCard(HEADLINES[1]) +
    kpiCard(HEADLINES[2]) +
    kpiCard(HEADLINES[3], sparkline(TOURISM_SERIES.map(function (d) { return d.value; }), "#ff9a5c")) +
    "</section>" +
    '<section class="panel"><div class="panel-head"><h2>Population is growing fast</h2>' +
    '<label class="ctl">Year <select id="pop-year">' + yearOpts + "</select></label></div>" +
    '<p class="readout">In <strong>' + popYear + '</strong>, Iceland had <strong>' + fmtNum(pop.value) + '</strong> residents (1 January). ' +
    "Growth since 2000: <strong>+" + Math.round((POPULATION_SERIES[POPULATION_SERIES.length - 1].value / POPULATION_SERIES[0].value - 1) * 100) + "%</strong>.</p>" +
    lineChart(POPULATION_SERIES, { height: 260, format: function (v) { return fmtNum(Math.round(v)); }, highlightYear: popYear, color: "#6fc3e8", area: true, aria: "Population of Iceland, 2000 to 2026" }) +
    srcLine(SOURCES.statice, "1 January each year, 2000–2026") +
    '<p><a class="btn" href="#/population">Population &amp; society →</a></p></section>' +
    '<section class="extremes"><h2>The extremes</h2><div class="extreme-grid">' +
    EXTREMES.map(function (e) {
      return '<div class="extreme"><p class="extreme-value">' + esc(e.value) + '</p><p class="extreme-label">' + esc(e.label) + '</p><p class="src">' + esc(e.source) + "</p></div>";
    }).join("") + "</div></section>" +
    '<section class="duo">' +
    '<div class="panel"><h2>Electricity: almost all renewable</h2>' +
    donutChart(
      ENERGY_MIX_2024.map(function (d, i) { return { label: d.label, value: d.pct, fill: ["#6fc3e8", "#57c785", "#b8e986", "#ff9a5c"][i] }; }),
      { centre: "99.98%", centreSub: "renewable, 2024" }) +
    '<ul class="legend">' + ENERGY_MIX_2024.map(function (d, i) {
      return '<li><span class="sw" style="background:' + ["#6fc3e8", "#57c785", "#b8e986", "#ff9a5c"][i] + '"></span>' + esc(d.label) + " — <strong>" + d.pct + "%</strong> (" + fmtNum(d.gwh) + " GWh)</li>";
    }).join("") + "</ul>" + srcLine(SOURCES.eurostat, "2024") +
    '<p><a class="btn" href="#/energy">Energy &amp; climate →</a></p></div>' +
    '<div class="panel"><div class="panel-head"><h2>Visitors: six per resident</h2>' +
    '<label class="ctl">Year <select id="tour-year">' + tourOpts + "</select></label></div>" +
    '<p class="readout">In <strong>' + tourYear + '</strong>, <strong>' + fmtNum(tour.value) + '</strong> foreign visitors arrived — ' +
    "about <strong>" + (tour.value / POPULATION_SERIES.find(function (d) { return d.year === 2024; }).value).toFixed(1) + "×</strong> the population.</p>" +
    lineChart(TOURISM_SERIES, { height: 240, format: function (v) { return (v / 1000000).toFixed(1) + "M"; }, highlightYear: tourYear, color: "#ff9a5c", area: true, aria: "Foreign visitors to Iceland, 2015 to 2024" }) +
    srcLine(SOURCES.touristboard, "2015–2024") +
    '<p><a class="btn" href="#/economy">Economy &amp; tourism →</a></p></div></section>' +
    '<section class="panel"><h2>What are you looking up?</h2><div class="quick-links">' +
    '<a href="#/regions">Where do Icelanders live? <span>8 regions, sortable table →</span></a>' +
    '<a href="#/energy">How is the island powered? <span>Hydro, geothermal, heat →</span></a>' +
    '<a href="#/explorer">Every indicator in one table <span>Search, filter, sort →</span></a>' +
    '<a href="#/sources">Where does each number come from? <span>Sources &amp; methods →</span></a>' +
    "</div></section>";
}

function renderPopulation() {
  const pop = POPULATION_SERIES.find(function (d) { return d.year === popYear; });
  const yearOpts = POPULATION_SERIES.map(function (d) {
    return '<option value="' + d.year + '"' + (d.year === popYear ? " selected" : "") + ">" + d.year + "</option>";
  }).join("");
  return '' +
    '<section class="hero slim"><p class="eyebrow">Population &amp; society</p><h1>390,000 people, mostly in one corner.</h1>' +
    '<p class="lede">Iceland is Europe’s most sparsely settled country — about 4 people per km² — and nearly two in three residents live in the Greater Reykjavík area.</p></section>' +
    '<section class="panel"><div class="panel-head"><h2>Population, 2000–2026</h2>' +
    '<label class="ctl">Year <select id="pop-year">' + yearOpts + "</select></label></div>" +
    '<p class="readout">On 1 January <strong>' + popYear + "</strong>: <strong>" + fmtNum(pop.value) + "</strong> residents.</p>" +
    lineChart(POPULATION_SERIES, { height: 260, format: function (v) { return fmtNum(Math.round(v)); }, highlightYear: popYear, color: "#6fc3e8", area: true, aria: "Population of Iceland, 2000 to 2026" }) +
    srcLine(SOURCES.statice, "1 January each year") +
    "<p>Growth is driven by immigration as much as by births: the fastest-growing regions in 2023 were the Southwest and the South (+4.1% each), and the highest share of foreign citizens — 26.8% — lives in the Southwest. " +
    "Only 5.8% of the population (22,385 people) lives in sparsely populated areas.</p>" + srcLine(SOURCES.statice, "2024") + "</section>" +
    '<section class="duo"><div class="panel"><h2>Who lives here</h2>' +
    hbarChart(AGE_GROUPS.map(function (d) { return { label: d.label, value: d.pct, display: d.pct + "%", fill: "#6fc3e8" }; }), { format: function (v) { return v + "%"; }, aria: "Age structure of Iceland, 2024" }) +
    srcLine(SOURCES.un, "2024") +
    "<p>Median age <strong>37.1 years</strong> (2024). The working-age share (15–64) is the residual of the two published groups.</p></div>" +
    '<div class="panel"><h2>Long lives</h2>' +
    hbarChart(LIFE_EXPECTANCY.map(function (d) { return { label: d.label, value: d.years, display: d.years + " yrs", fill: "#57c785" }; }), { format: function (v) { return v + " yrs"; }, aria: "Life expectancy at birth, 2024" }) +
    srcLine(SOURCES.worldbank, "2024") +
    "<p>Icelandic women live <strong>3.3 years</strong> longer than Icelandic men on average — one of the narrower gaps in Europe.</p></div></section>" +
    '<section class="panel"><h2>Largest towns</h2>' +
    '<table class="data" id="towns-table"><thead><tr><th data-type="text">Town</th><th data-type="text">Kind</th><th data-type="num">Population</th><th data-type="text">Region</th></tr></thead><tbody>' +
    TOWNS.map(function (t) {
      return "<tr><td>" + esc(t.name) + "</td><td>" + esc(t.kind) + "</td><td data-sort=\"" + t.pop + "\">" + fmtNum(t.pop) + "</td><td>" + esc(t.region) + "</td></tr>";
    }).join("") + "</tbody></table>" + srcLine(SOURCES.statice, "1 January 2024") +
    '<p>Click any column heading to sort. Reykjavík municipality alone holds about 36% of the country; the Greater Reykjavík urban area holds about 63%.</p></section>';
}

function renderEnergy() {
  const mixItems = ENERGY_MIX_2024.map(function (d, i) {
    return { label: d.label, value: energyUnit === "pct" ? d.pct : d.gwh, display: energyUnit === "pct" ? d.pct + "%" : fmtNum(d.gwh) + " GWh", fill: ["#6fc3e8", "#57c785", "#b8e986", "#ff9a5c"][i] };
  });
  return '' +
    '<section class="hero slim"><p class="eyebrow">Energy &amp; climate</p><h1>Powered by falling water and hot rock.</h1>' +
    '<p class="lede">Iceland sits on the Mid-Atlantic Ridge. Its rivers and its volcanoes do the work other countries buy oil and gas for: 99.98% of electricity is renewable, and geothermal water heats about nine in ten homes.</p></section>' +
    '<section class="panel"><div class="panel-head"><h2>Electricity generation, 2024</h2>' +
    '<div class="seg" role="group" aria-label="Units"><button id="unit-pct" class="' + (energyUnit === "pct" ? "on" : "") + '">Share %</button><button id="unit-gwh" class="' + (energyUnit === "gwh" ? "on" : "") + '">GWh</button></div></div>' +
    hbarChart(mixItems, { format: function (v) { return energyUnit === "pct" ? v + "%" : fmtNum(v) + " GWh"; }, aria: "Electricity generation by source, 2024" }) +
    srcLine(SOURCES.eurostat, "2024 · total 19,606 GWh") +
    "<p>Hydropower does the heavy lifting and geothermal covers the rest; wind and fossil fuels are rounding errors. " +
    "Electricity use per person is about <strong>50 MWh a year</strong> — among the highest in the world — because aluminium smelting and data centres run on the same cheap, clean power.</p></section>" +
    '<section class="duo"><div class="panel"><h2>All energy, not just electricity</h2>' +
    hbarChart(PRIMARY_ENERGY_2021.map(function (d) { return { label: d.label, value: d.pct, display: d.pct + "%", fill: "#57c785" }; }), { format: function (v) { return v + "%"; }, aria: "Primary energy supply, 2021" }) +
    srcLine(SOURCES.orkustofnun, "2021, via ÍSOR 2023") +
    "<p>Geothermal supplies <strong>70.4%</strong> of all primary energy — mostly as heat, not electricity. Oil is down to about a tenth, and almost all of that is ships, aircraft and vehicles.</p></div>" +
    '<div class="panel"><h2>Heat from the ground</h2><p class="big-num">~90%</p>' +
    "<p><strong>of homes are heated with geothermal water</strong>, piped straight from boreholes through district heating. The rest are heated with renewable electricity — so effectively no Icelandic home burns fuel to stay warm.</p>" +
    srcLine(SOURCES.orkustofnun, "2020") +
    '<p class="big-num small">99.98%</p><p><strong>of electricity was renewable in every year since 1990</strong> — the grid was never significantly fossil.</p>' + srcLine(SOURCES.eurostat, "1990–2024") + "</div></section>" +
    '<section class="panel"><h2>Fire and ice, by the numbers</h2><div class="extreme-grid">' +
    '<div class="extreme"><p class="extreme-value">30</p><p class="extreme-label">active volcanic systems</p><p class="src">' + esc(SOURCES.metoffice) + "</p></div>" +
    '<div class="extreme"><p class="extreme-value">11%</p><p class="extreme-label">of the land under glaciers — 269 named glaciers</p><p class="src">' + esc(SOURCES.esa) + "</p></div>" +
    '<div class="extreme"><p class="extreme-value">~8,000 km²</p><p class="extreme-label">Vatnajökull, Europe’s largest glacier</p><p class="src">' + esc(SOURCES.esa) + "</p></div>" +
    '<div class="extreme"><p class="extreme-value">160+</p><p class="extreme-label">eruptions since settlement in the 9th century</p><p class="src">' + esc(SOURCES.metoffice) + "</p></div>" +
    "</div><p>Grímsvötn, under Vatnajökull, is the country’s most active volcano. About a third of the island lies inside active volcanic zones.</p></section>";
}

function renderEconomy() {
  const tour = TOURISM_SERIES.find(function (d) { return d.year === tourYear; });
  const tourOpts = TOURISM_SERIES.map(function (d) {
    return '<option value="' + d.year + '"' + (d.year === tourYear ? " selected" : "") + ">" + d.year + "</option>";
  }).join("");
  return '' +
    '<section class="hero slim"><p class="eyebrow">Economy</p><h1>Small economy, rich country.</h1>' +
    '<p class="lede">Iceland’s GDP is about $39 billion — small in absolute terms, but $98,323 per person in 2025, the 8th highest of 197 economies. Fish, aluminium, and visitors pay for most of it.</p></section>' +
    '<section class="kpis">' +
    '<article class="kpi"><p class="kpi-label">GDP</p><p class="kpi-value">$38.6 bn</p><p class="kpi-note">current US$, 2025</p><p class="src">' + esc(SOURCES.worldbank) + "</p></article>" +
    '<article class="kpi"><p class="kpi-label">GDP per capita</p><p class="kpi-value">$98,323</p><p class="kpi-note">current US$, 2025 · 8th of 197</p><p class="src">' + esc(SOURCES.worldbank) + "</p></article>" +
    '<article class="kpi"><p class="kpi-label">Inflation (CPI)</p><p class="kpi-value">4.1%</p><p class="kpi-note">annual, 2025 · was 8.7% in 2023</p><p class="src">' + esc(SOURCES.imf) + "</p></article>" +
    '<article class="kpi"><p class="kpi-label">Unemployment</p><p class="kpi-value">3.6%</p><p class="kpi-note">of labour force, 2025 · youth 8.7%</p><p class="src">' + esc(SOURCES.ilo) + "</p></article></section>" +
    '<section class="duo"><div class="panel"><h2>Inflation is coming down</h2>' +
    hbarChart(INFLATION_SERIES.map(function (d) { return { label: String(d.year), value: d.value, display: d.value + "%", fill: "#ff9a5c" }; }), { format: function (v) { return v + "%"; }, aria: "Consumer price inflation, 2021 to 2025" }) +
    srcLine(SOURCES.imf, "2021–2025") +
    "<p>Prices rose 8.7% in 2023, then eased to 5.9% in 2024 and 4.1% in 2025. Real GDP grew 1.3% in 2025 after shrinking 0.9% in 2024.</p>" + srcLine(SOURCES.imf, "2025") + "</div>" +
    '<div class="panel"><h2>Who works where</h2>' +
    hbarChart(EMPLOYMENT_SECTORS.map(function (d) { return { label: d.label, value: d.pct, display: d.pct + "%", fill: "#6fc3e8" }; }), { format: function (v) { return v + "%"; }, aria: "Employment by sector, 2024" }) +
    srcLine(SOURCES.ilo, "2024") +
    "<p>Services dominate — tourism alone is <strong>8.8% of GDP</strong> (2025). Fishing and fish processing still matter out of proportion to their headcount, and aluminium smelting is the largest single user of electricity.</p>" + srcLine(SOURCES.touristboard, "2025") + "</div></section>" +
    '<section class="panel"><div class="panel-head"><h2>Tourism: the boom, the crash, the recovery</h2>' +
    '<label class="ctl">Year <select id="tour-year">' + tourOpts + "</select></label></div>" +
    '<p class="readout">In <strong>' + tourYear + "</strong>: <strong>" + fmtNum(tour.value) + "</strong> foreign visitors.</p>" +
    lineChart(TOURISM_SERIES, { height: 260, format: function (v) { return (v / 1000000).toFixed(1) + "M"; }, highlightYear: tourYear, color: "#ff9a5c", area: true, aria: "Foreign visitors to Iceland, 2015 to 2024" }) +
    srcLine(SOURCES.touristboard, "2015–2024") +
    "<p>Visitors tripled between 2010 and 2018, collapsed to 482,108 in the pandemic year 2020, and by 2024 were back to <strong>2.26 million</strong> — the second-highest count on record. Only 2018 saw more.</p>" +
    '<h3>Where visitors come from, 2024</h3>' +
    '<table class="data" id="visitors-table"><thead><tr><th data-type="text">Country</th><th data-type="num">Visitors</th><th data-type="num">Share</th></tr></thead><tbody>' +
    VISITORS_BY_COUNTRY.map(function (v) {
      const share = (v.visitors / 2261391 * 100).toFixed(1);
      return "<tr><td>" + esc(v.country) + "</td><td data-sort=\"" + v.visitors + "\">" + fmtNum(v.visitors) + "</td><td data-sort=\"" + share + "\">" + share + "%</td></tr>";
    }).join("") + "</tbody></table>" + srcLine(SOURCES.touristboard, "2024 · total 2,261,391") + "</section>";
}

function renderRegions() {
  const total = REGIONS.reduce(function (s, r) { return s + r.pop; }, 0);
  const r = REGIONS.find(function (x) { return x.name === selectedRegion; }) || REGIONS[0];
  const opts = REGIONS.map(function (x) {
    return '<option value="' + esc(x.name) + '"' + (x.name === selectedRegion ? " selected" : "") + ">" + esc(x.name) + "</option>";
  }).join("");
  return '' +
    '<section class="hero slim"><p class="eyebrow">Regions &amp; towns</p><h1>Eight regions, one crowded corner.</h1>' +
    '<p class="lede">The Capital Region holds 244,177 people on 1,062 km². The other seven regions share the remaining 139,549 people across 101,738 km² — the Westfjords have fewer people per km² than most deserts have towns.</p></section>' +
    '<section class="panel"><div class="panel-head"><h2>Pick a region</h2>' +
    '<label class="ctl">Region <select id="region-select">' + opts + "</select></label></div>" +
    '<div class="region-detail"><p class="region-name">' + esc(r.name) + ' <span class="icelandic">' + esc(r.icelandic) + "</span></p>" +
    '<div class="kpis tight">' +
    '<article class="kpi"><p class="kpi-label">Population</p><p class="kpi-value">' + fmtNum(r.pop) + '</p><p class="kpi-note">' + (r.pop / total * 100).toFixed(1) + "% of Iceland</p></article>" +
    '<article class="kpi"><p class="kpi-label">Area</p><p class="kpi-value">' + fmtNum(r.area) + ' km²</p><p class="kpi-note">main town: ' + esc(r.centre) + "</p></article>" +
    '<article class="kpi"><p class="kpi-label">Density</p><p class="kpi-value">' + (r.pop / r.area).toFixed(1) + ' / km²</p><p class="kpi-note">national average: 3.7 / km²</p></article></div>' +
    srcLine(SOURCES.statice, "1 January 2024") + "</div></section>" +
    '<section class="panel"><h2>All regions, 1 January 2024</h2><p>Click any column heading to sort.</p>' +
    '<table class="data" id="regions-table"><thead><tr><th data-type="text">Region</th><th data-type="num">Population</th><th data-type="num">Area (km²)</th><th data-type="num">Density (/km²)</th><th data-type="num">Share</th><th data-type="text">Main town</th></tr></thead><tbody>' +
    REGIONS.map(function (x) {
      return "<tr><td>" + esc(x.name) + "</td><td data-sort=\"" + x.pop + "\">" + fmtNum(x.pop) + "</td><td data-sort=\"" + x.area + "\">" + fmtNum(x.area) + "</td><td data-sort=\"" + (x.pop / x.area).toFixed(2) + "\">" + (x.pop / x.area).toFixed(1) + "</td><td data-sort=\"" + (x.pop / total * 100).toFixed(2) + "\">" + (x.pop / total * 100).toFixed(1) + "%</td><td>" + esc(x.centre) + "</td></tr>";
    }).join("") + "</tbody></table>" + srcLine(SOURCES.statice, "1 January 2024 · densities computed from the two published columns") + "</section>";
}

function renderExplorer() {
  const cats = ["All", "People", "Energy", "Economy", "Geography"];
  const rows = INDICATORS.filter(function (ind) {
    const okCat = explorerCat === "All" || ind.category === explorerCat;
    const q = explorerQuery.trim().toLowerCase();
    const okQ = !q || ind.name.toLowerCase().includes(q) || ind.source.toLowerCase().includes(q) || ind.note.toLowerCase().includes(q);
    return okCat && okQ;
  });
  return '' +
    '<section class="hero slim"><p class="eyebrow">Data explorer</p><h1>Every indicator, in one table.</h1>' +
    '<p class="lede">All ' + INDICATORS.length + " indicators on this site, with their value, year and source. Search it, filter it by topic, or sort any column.</p></section>" +
    '<section class="panel"><div class="explorer-bar">' +
    '<label class="ctl grow">Search <input id="explorer-q" type="search" placeholder="e.g. geothermal, GDP, life…" value="' + esc(explorerQuery) + '"></label>' +
    '<div class="chips" role="group" aria-label="Category">' + cats.map(function (c) {
      return '<button data-cat="' + c + '" class="' + (explorerCat === c ? "on" : "") + '">' + c + "</button>";
    }).join("") + "</div></div>" +
    '<p class="readout">Showing <strong>' + rows.length + "</strong> of " + INDICATORS.length + " indicators.</p>" +
    '<table class="data" id="explorer-table"><thead><tr><th data-type="text">Indicator</th><th data-type="text">Topic</th><th data-type="text">Value</th><th data-type="text">Unit</th><th data-type="num">Year</th><th data-type="text">Source</th></tr></thead><tbody>' +
    (rows.length ? rows.map(function (ind) {
      return "<tr><td>" + esc(ind.name) + (ind.note ? ' <span class="note">' + esc(ind.note) + "</span>" : "") + "</td><td>" + esc(ind.category) + "</td><td><strong>" + esc(ind.value) + "</strong></td><td>" + esc(ind.unit) + "</td><td data-sort=\"" + ind.year + "\">" + ind.year + "</td><td>" + esc(ind.source) + "</td></tr>";
    }).join("") : '<tr><td colspan="6">No indicators match that search. Try a shorter word — “energy”, “GDP”, “life”.</td></tr>') +
    "</tbody></table>" +
    "<p>Values are quoted exactly as published; “computed” values are arithmetic on two published figures and are labelled as such.</p></section>";
}

function renderSources() {
  const groups = [
    { title: "People", items: [SOURCES.statice + " — population, regions, towns, foreign citizens", SOURCES.un + " — age structure and median age", SOURCES.worldbank + " — life expectancy, density"] },
    { title: "Energy & climate", items: [SOURCES.eurostat + " — electricity generation by source, 2024", SOURCES.orkustofnun + " — primary energy and home heating", SOURCES.metoffice + " — volcanic systems and eruptions", SOURCES.esa + " — glacier cover and Vatnajökull"] },
    { title: "Economy", items: [SOURCES.worldbank + " — GDP, GDP per capita", SOURCES.imf + " — growth and inflation", SOURCES.ilo + " — unemployment and employment by sector", SOURCES.touristboard + " — visitor arrivals and tourism share of GDP"] },
  ];
  return '' +
    '<section class="hero slim"><p class="eyebrow">Sources &amp; methods</p><h1>Where every number comes from.</h1>' +
    '<p class="lede">A statistics site is only as good as its sources. Every figure on this site names its source and year on the page where it appears; this page collects them all, and explains the definitions that trip people up.</p></section>' +
    groups.map(function (g) {
      return '<section class="panel"><h2>' + esc(g.title) + "</h2><ul class=\"source-list\">" + g.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></section>";
    }).join("") +
    '<section class="panel"><h2>Definitions that matter</h2><ul class="source-list">' +
    "<li><strong>Population dates.</strong> Statistics Iceland publishes population on 1 January; the UN publishes mid-year estimates. The two differ by a few thousand people — this site uses the 1 January series everywhere and says so.</li>" +
    "<li><strong>Visitors vs passengers.</strong> The 2.26 million figure counts foreign visitors departing via Keflavík Airport. The count of all arriving passengers at Keflavík is higher, because it includes Icelanders flying home.</li>" +
    "<li><strong>Renewable electricity vs renewable energy.</strong> 99.98% of <em>electricity</em> is renewable, but only about 85% of <em>all</em> primary energy is — transport still burns oil.</li>" +
    "<li><strong>Volcanic systems.</strong> The Catalogue of Icelandic Volcanoes lists 33 volcanic systems; about 30 are classed as active. A system is a zone of fissures and craters, not a single mountain.</li>" +
    "<li><strong>Computed values.</strong> Densities, shares and per-person figures are arithmetic on two published numbers and are labelled “computed”.</li>" +
    "</ul><p>Figures checked " + esc(SITE_META.updated) + ". If a source revises a number, this page is where the correction would land.</p></section>";
}

function render() {
  const hash = location.hash || "#/";
  const app = document.getElementById("app");
  document.querySelectorAll("nav a").forEach(function (a) {
    a.classList.toggle("active", a.getAttribute("href") === hash || (hash === "" && a.getAttribute("href") === "#/"));
  });
  let html = "";
  if (hash === "#/population") html = renderPopulation();
  else if (hash === "#/energy") html = renderEnergy();
  else if (hash === "#/economy") html = renderEconomy();
  else if (hash === "#/regions") html = renderRegions();
  else if (hash === "#/explorer") html = renderExplorer();
  else if (hash === "#/sources") html = renderSources();
  else html = renderHome();
  app.innerHTML = html;
  window.scrollTo(0, 0);
  // Wire up this page's controls.
  document.querySelectorAll("#pop-year").forEach(function (sel) {
    sel.addEventListener("change", function () { popYear = Number(sel.value); render(); });
  });
  document.querySelectorAll("#tour-year").forEach(function (sel) {
    sel.addEventListener("change", function () { tourYear = Number(sel.value); render(); });
  });
  const pctBtn = document.getElementById("unit-pct");
  if (pctBtn) pctBtn.addEventListener("click", function () { energyUnit = "pct"; render(); });
  const gwhBtn = document.getElementById("unit-gwh");
  if (gwhBtn) gwhBtn.addEventListener("click", function () { energyUnit = "gwh"; render(); });
  const regionSel = document.getElementById("region-select");
  if (regionSel) regionSel.addEventListener("change", function () { selectedRegion = regionSel.value; render(); });
  document.querySelectorAll("table.data").forEach(attachSort);
  const q = document.getElementById("explorer-q");
  if (q) {
    q.addEventListener("input", function () {
      explorerQuery = q.value;
      const pos = q.selectionStart;
      render();
      const nq = document.getElementById("explorer-q");
      nq.focus();
      nq.setSelectionRange(pos, pos);
    });
  }
  document.querySelectorAll(".chips button").forEach(function (btn) {
    btn.addEventListener("click", function () { explorerCat = btn.getAttribute("data-cat"); render(); });
  });
}

window.addEventListener("hashchange", render);
