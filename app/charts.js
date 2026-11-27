// Hand-written SVG charts — no library. Every chart is built from the
// figures in data.js and labelled with its source and year.

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function fmtNum(n) {
  return n.toLocaleString("en-US");
}

function niceMax(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const d = v / p;
  const m = d <= 1 ? 1 : d <= 2 ? 2 : d <= 2.5 ? 2.5 : d <= 5 ? 5 : 10;
  return m * p;
}

// Line chart with labelled points. opts: {width, height, yLabel, format,
// highlightYear, color, area}. Returns an SVG string.
function lineChart(series, opts) {
  const w = opts.width || 720;
  const h = opts.height || 260;
  const padL = 58, padR = 14, padT = 14, padB = 30;
  const iw = w - padL - padR, ih = h - padT - padB;
  const vals = series.map(function (d) { return d.value; });
  const max = niceMax(Math.max.apply(null, vals) * 1.05);
  const min = Math.min.apply(null, vals) * 0.9;
  const xs = series.map(function (d, i) {
    return padL + (series.length === 1 ? iw / 2 : (i / (series.length - 1)) * iw);
  });
  const ys = vals.map(function (v) { return padT + ih - ((v - min) / (max - min)) * ih; });
  const points = series.map(function (d, i) { return xs[i].toFixed(1) + "," + ys[i].toFixed(1); }).join(" ");
  const color = opts.color || "#57c785";
  let grid = "";
  for (let g = 0; g <= 4; g++) {
    const gv = min + ((max - min) * g) / 4;
    const gy = padT + ih - (g / 4) * ih;
    grid += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" class="grid"/>' +
      '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" class="axis" text-anchor="end">' + esc(opts.format(gv)) + "</text>";
  }
  let dots = "";
  series.forEach(function (d, i) {
    const hl = opts.highlightYear === d.year;
    dots += '<circle cx="' + xs[i].toFixed(1) + '" cy="' + ys[i].toFixed(1) + '" r="' + (hl ? 6 : 3.5) + '" class="' + (hl ? "dot-hl" : "dot") + '"/>' +
      '<text x="' + xs[i].toFixed(1) + '" y="' + (h - 8) + '" class="axis" text-anchor="middle">' + d.year + "</text>";
    if (hl || i === series.length - 1) {
      dots += '<text x="' + xs[i].toFixed(1) + '" y="' + (ys[i] - 10).toFixed(1) + '" class="val" text-anchor="middle">' + esc(opts.format(d.value)) + "</text>";
    }
  });
  const area = opts.area
    ? '<polygon points="' + padL + "," + (padT + ih) + " " + points + " " + (w - padR) + "," + (padT + ih) + '" class="area"/>'
    : "";
  return '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(opts.aria || "Line chart") + '">' +
    grid + area + '<polyline points="' + points + '" class="line" stroke="' + color + '"/>' + dots + "</svg>";
}

// Horizontal bar chart. items: [{label, value, display}]. opts: {format, color}.
function hbarChart(items, opts) {
  const w = opts.width || 720;
  const rowH = 34, padL = 170, padR = 90, padT = 6, padB = 6;
  const h = padT + padB + items.length * rowH;
  const max = Math.max.apply(null, items.map(function (d) { return d.value; }));
  const color = opts.color || "#6fc3e8";
  let rows = "";
  items.forEach(function (d, i) {
    const y = padT + i * rowH;
    const bw = Math.max(2, ((w - padL - padR) * d.value) / max);
    rows += '<text x="' + (padL - 8) + '" y="' + (y + 21) + '" class="bar-label" text-anchor="end">' + esc(d.label) + "</text>" +
      '<rect x="' + padL + '" y="' + (y + 7) + '" width="' + bw.toFixed(1) + '" height="20" rx="4" fill="' + (d.fill || color) + '"/>' +
      '<text x="' + (padL + bw + 8).toFixed(1) + '" y="' + (y + 22) + '" class="val">' + esc(d.display || opts.format(d.value)) + "</text>";
  });
  return '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(opts.aria || "Bar chart") + '">' + rows + "</svg>";
}

// Donut chart with a centre label. items: [{label, value, fill}].
function donutChart(items, opts) {
  const size = opts.size || 220;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, thick = 34;
  const total = items.reduce(function (s, d) { return s + d.value; }, 0);
  let a0 = -Math.PI / 2, arcs = "";
  items.forEach(function (d) {
    const frac = d.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    if (frac > 0.001) {
      arcs += '<path d="M ' + x0.toFixed(1) + " " + y0.toFixed(1) + " A " + r + " " + r + " 0 " + large + " 1 " + x1.toFixed(1) + " " + y1.toFixed(1) +
        '" fill="none" stroke="' + d.fill + '" stroke-width="' + thick + '"/>';
    }
    a0 = a1;
  });
  return '<svg viewBox="0 0 ' + size + " " + size + '" class="donut" role="img" aria-label="' + esc(opts.aria || "Donut chart") + '">' +
    arcs +
    '<text x="' + cx + '" y="' + (cy - 4) + '" class="donut-big" text-anchor="middle">' + esc(opts.centre) + "</text>" +
    '<text x="' + cx + '" y="' + (cy + 18) + '" class="donut-small" text-anchor="middle">' + esc(opts.centreSub) + "</text></svg>";
}

// Small sparkline for KPI cards. values: [numbers].
function sparkline(values, color) {
  const w = 120, h = 34;
  const max = Math.max.apply(null, values), min = Math.min.apply(null, values);
  const pts = values.map(function (v, i) {
    const x = 2 + (i / (values.length - 1)) * (w - 4);
    const y = h - 4 - ((v - min) / ((max - min) || 1)) * (h - 8);
    return x.toFixed(1) + "," + y.toFixed(1);
  }).join(" ");
  return '<svg viewBox="0 0 ' + w + " " + h + '" class="spark" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="' + (color || "#57c785") + '" stroke-width="2"/></svg>';
}
