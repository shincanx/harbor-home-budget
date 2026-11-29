// Harbor & Home — small SVG charts, drawn from the family's own figures.
// No chart library: a donut is circles with dash offsets, bars are rectangles,
// so the first load stays tiny and every chart is real data, not decoration.

const DONUT_COLORS = [
  "#0f4c4a", "#17706a", "#7fb5a8", "#c99a2e", "#d96a4a",
  "#5b8a72", "#e0a458", "#8a6d3b", "#4a7a96", "#b0563a",
  "#3f6b5a", "#d9c27a", "#6b8e7a", "#a85438",
];

/** Donut of planned spending by category. Returns an SVG string. */
export function buildDonut(parts, size = 190) {
  const total = parts.reduce((sum, p) => sum + p.value, 0) || 1;
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = parts.map((part, i) => {
    const frac = part.value / total;
    const dash = frac * circumference;
    const color = DONUT_COLORS[i % DONUT_COLORS.length];
    const circle = `<circle cx="95" cy="95" r="${radius}" fill="none" stroke="${color}" stroke-width="26" stroke-dasharray="${dash.toFixed(2)} ${(
      circumference - dash
    ).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
    offset += dash;
    return circle;
  }).join("");
  const center = `<text x="95" y="90" text-anchor="middle" font-size="15" fill="#6b6a5e">planned</text>` +
    `<text x="95" y="112" text-anchor="middle" font-size="21" font-weight="700" fill="#14332f">$${Math.round(total).toLocaleString("en-US")}</text>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 190 190" role="img" aria-label="Donut chart of planned spending by category">${segments}${center}</svg>`;
}

/** Paired income/spending bars for the six-month history. */
export function buildMonthBars(history) {
  const max = Math.max(...history.map((h) => Math.max(h.income, h.spent)));
  const columns = history.map((h) => {
    const incH = Math.round((h.income / max) * 150);
    const spdH = Math.round((h.spent / max) * 150);
    return `<div class="month-col"><div class="pair">` +
      `<i class="inc" style="height:${incH}px" title="Income ${h.month}: $${h.income.toLocaleString("en-US")}"></i>` +
      `<i class="spd" style="height:${spdH}px" title="Spent ${h.month}: $${h.spent.toLocaleString("en-US")}"></i>` +
      `</div><small>${h.month}</small></div>`;
  }).join("");
  return `<div class="month-bars">${columns}</div>` +
    `<div class="legend-inline"><span><i style="background:#17706a"></i>Income</span><span><i style="background:#c65a3c"></i>Spent</span></div>`;
}

/** Net-worth trend as a simple line chart. */
export function buildNetWorthLine(trend) {
  const width = 520;
  const height = 120;
  const pad = 8;
  const min = Math.min(...trend) - 1000;
  const max = Math.max(...trend) + 1000;
  const points = trend.map((value, i) => {
    const x = pad + (i * (width - pad * 2)) / (trend.length - 1);
    const y = height - pad - ((value - min) / (max - min)) * (height - pad * 2);
    return [x, y];
  });
  const line = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const dots = points.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#0f4c4a" />`).join("");
  const labels = trend.map((value, i) => {
    const [x, y] = points[i];
    return `<text x="${x.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="#6b6a5e">$${Math.round(value / 1000)}k</text>`;
  }).join("");
  return `<svg width="100%" viewBox="0 0 ${width} ${height}" role="img" aria-label="Net worth rising from $${Math.round(
    trend[0] / 1000
  )}k to $${Math.round(trend[trend.length - 1] / 1000)}k over six months">` +
    `<path d="${line}" fill="none" stroke="#17706a" stroke-width="2.5" />${dots}${labels}</svg>`;
}

/** One horizontal planned-vs-spent bar row, used on the budget page. */
export function plannedVsSpentRow(cat, spent) {
  const pct = cat.planned > 0 ? Math.min(100, (spent / cat.planned) * 100) : 0;
  const over = spent > cat.planned;
  const left = cat.planned - spent;
  return `<div class="bar-row"><span>${cat.name}</span>` +
    `<span class="bar-track"><span class="bar-fill${over ? " over" : ""}" style="display:block;width:${pct.toFixed(1)}%"></span></span>` +
    `<span class="nums">$${Math.round(spent).toLocaleString("en-US")} of $${cat.planned.toLocaleString("en-US")}${over ? ` <span class="over">+$${Math.round(spent - cat.planned)} over</span>` : ` · $${Math.round(left)} left`}</span></div>`;
}
