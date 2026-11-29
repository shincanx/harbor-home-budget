// Harbor & Home — one render function per page. Each page is plain HTML the
// router swaps into #view; every button, slider and form carries a
// data-action so main.js can answer it in one place. All figures come from
// store.js, so a change anywhere shows everywhere at once.

import {
  state, money, money0, totalIncome, totalPlanned, totalSpent, totalSaved,
  moneyLeft, unpaidBills, unpaidBillsTotal, afterBillsLeft, plannedSplit,
  spentByCategory, goalsTotal, netWorth, daysLeftInMonth, nextPayday,
  categoryName, HOUSEHOLD, INCOME, SUBSCRIPTIONS, HISTORY, NET_WORTH, DEBTS, PAYDAYS,
} from "./store.js";
import { buildDonut, buildMonthBars, buildNetWorthLine } from "./charts.js";

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function pageHead(title, lede) {
  return `<div class="page-head"><div class="lede"><h1>${title}</h1><p>${lede}</p></div></div>`;
}

function moneyFlow() {
  const income = totalIncome();
  const spentExSavings = totalSpent() - totalSaved();
  const left = moneyLeft();
  const rows = (items) =>
    items.map(([label, value]) => `<div class="flow-item"><span>${label}</span><b>${money0(value)}</b></div>`).join("");
  const needs = state.categories.filter((c) => c.kind === "needs" && c.id !== "savings");
  const topNeeds = [...needs].sort((a, b) => b.spent - a.spent).slice(0, 3);
  const topSum = topNeeds.reduce((s, c) => s + c.spent, 0);
  return `<div class="flow">
    <div class="flow-col"><h4>Came in</h4>${rows(INCOME.map((i) => [i.source.split(" — ")[0], i.amount]))}
      <div class="flow-total"><span>Income</span><span>${money0(income)}</span></div></div>
    <div class="flow-arrow" aria-hidden="true">→</div>
    <div class="flow-col"><h4>Went out on life</h4>${rows(topNeeds.map((c) => [c.name, c.spent]))}${rows([["Everything else", spentExSavings - topSum]])}
      <div class="flow-total"><span>Spent</span><span>${money0(spentExSavings)}</span></div></div>
    <div class="flow-arrow" aria-hidden="true">→</div>
    <div class="flow-col"><h4>Stayed in the harbor</h4>${rows([["Moved to savings", totalSaved()], ["Still to spend", left]])}
      <div class="flow-total"><span>Kept</span><span>${money0(totalSaved() + left)}</span></div></div>
  </div>`;
}

function upcomingBillsCard() {
  const unpaid = unpaidBills();
  const paidCount = state.bills.filter((b) => b.paid).length;
  const items = unpaid.map((b) => `<li><span class="tx-name">${esc(b.name)}<small>Due Nov ${b.due} · ${esc(b.note)}</small></span><span class="money over">${money(b.amount)}</span></li>`).join("");
  return `<div class="card"><div class="card-head"><h2>Still due before December</h2><span class="pill coral">${unpaid.length} unpaid</span></div>
    <ul class="tx-list">${items || `<li>Nothing left due — the month is fully paid.</li>`}</ul>
    <p class="small muted" style="margin-top:10px">${paidCount} of ${state.bills.length} bills already paid · ${money0(state.bills.reduce((s, b) => s + b.amount, 0))} scheduled this month. <a href="#/bills">See the calendar →</a></p></div>`;
}

function goalsSnapshotCard() {
  const totals = goalsTotal();
  const rows = state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    return `<div class="goal"><div class="goal-top"><b>${esc(g.name)}</b><span class="money">${money0(g.saved)} of ${money0(g.target)}</span></div>
      <div class="bar-track"><div class="bar-fill gold" style="display:block;width:${pct.toFixed(1)}%"></div></div>
      <div class="small muted">${esc(g.note)} · ${Math.round(pct)}% there</div></div>`;
  }).join("");
  return `<div class="card"><div class="card-head"><h2>Savings goals</h2><span class="pill gold">${money0(totals.saved)} saved</span></div>${rows}
    <p class="small muted" style="margin-top:10px">${money0(totals.saved)} of ${money0(totals.target)} across ${state.goals.length} goals. <a href="#/goals">Add funds →</a></p></div>`;
}

function recentTransactionsCard() {
  const recent = [...state.transactions].sort((a, b) => b.day - a.day || b.id - a.id).slice(0, 8);
  const items = recent.map((t) => `<li><span class="tx-name">${esc(t.merchant)}<small>Nov ${t.day} · ${categoryName(t.category)}</small></span><span class="money">${money(t.amount)}</span></li>`).join("");
  return `<div class="card"><div class="card-head"><h2>Latest spending</h2><a class="linklike" href="#/transactions">Full ledger →</a></div>
    <ul class="tx-list">${items}</ul></div>`;
}

export function renderDashboard() {
  const income = totalIncome();
  const spent = totalSpent();
  const saved = totalSaved();
  const left = moneyLeft();
  const unpaid = unpaidBillsTotal();
  const after = afterBillsLeft();
  const payday = nextPayday();
  const donutParts = state.categories.map((c) => ({ label: c.name, value: c.planned }));
  const donutColors = ["#0f4c4a", "#17706a", "#7fb5a8", "#c99a2e", "#d96a4a", "#5b8a72", "#e0a458", "#8a6d3b", "#4a7a96", "#b0563a", "#3f6b5a", "#d9c27a", "#6b8e7a", "#a85438"];
  const legend = state.categories.map((c, i) => `<li><span class="swatch" style="background:${donutColors[i % donutColors.length]}"></span>${c.name}<b>${money0(c.planned)}</b></li>`).join("");
  return `${pageHead("November is nearly home.", "Two days left in the month, and the Lindqvists can see the shore: every dollar has a job, the bills are nearly all paid, and the harbor — savings — kept what it was owed.")}
  <div class="grid grid-hero">
    <section class="card teal">
      <div class="hero-label">Left to spend in November</div>
      <div class="hero-number">${money(left)}</div>
      <p style="margin-top:8px">Spent ${money(spent)} of ${money0(income)} income · ${money0(saved)} already moved to savings.</p>
      <p><strong>${money0(unpaid)} still due</strong> (${unpaidBills().length} bills) — after those, <strong>${money0(after)} to spare</strong>. The month lands exactly on plan.</p>
      <div class="stat-row">
        <div class="stat"><b>${money0(income)}</b><span>Income</span></div>
        <div class="stat"><b>${money0(spent)}</b><span>Spent</span></div>
        <div class="stat gold"><b>${money0(saved)}</b><span>Saved</span></div>
        <div class="stat warn"><b>${money0(left)}</b><span>Left · ${daysLeftInMonth()} days</span></div>
      </div>
      <p style="margin-top:14px;margin-bottom:0">⚓ Next payday: <strong>${payday.label} ${payday.date} — ${money0(payday.amount)}</strong>, in ${payday.daysAway} days. Sofia's invoices land Dec 15.</p>
      <div style="border-top:1px solid rgba(255,255,255,.25);margin-top:14px;padding-top:12px">
        <div class="hero-label" style="color:#bcd8cf;margin-bottom:8px">Coming into the harbor</div>
        ${PAYDAYS.map((p) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-size:14px"><span>${p.label} · ${p.date}</span><b class="money">${money0(p.amount)}</b></div>`).join("")}
        <p class="small" style="margin:8px 0 0;color:#bcd8cf">December opens with ${money0(PAYDAYS.reduce((s, p) => s + p.amount, 0))} on its way — the mortgage is covered before the 1st.</p>
      </div>
    </section>
    <section class="card tinted">
      <div class="card-head"><h2>Where November's money went</h2></div>
      <div class="donut-wrap">${buildDonut(donutParts)}<ul class="legend">${legend}</ul></div>
      <p class="small muted">Planned spending by category. Housing and transport carry the month — the mortgage and the car do the heavy lifting.</p>
    </section>
  </div>
  <div class="grid grid-2" style="margin-top:16px">
    <section class="card"><div class="card-head"><h2>How the money flowed</h2><span class="pill">Nov 1–29</span></div>${moneyFlow()}
      <p class="small muted" style="margin-top:12px">Every dollar in, every dollar out, every dollar kept. The flow balances: ${money0(income)} in = ${money0(spent - saved)} spent on life + ${money0(saved)} saved + ${money0(left)} left.</p></section>
    ${upcomingBillsCard()}
  </div>
  <div class="grid grid-2" style="margin-top:16px">
    ${goalsSnapshotCard()}
    ${recentTransactionsCard()}
  </div>`;
}

export function renderBudget() {
  const income = totalIncome();
  const planned = totalPlanned();
  const unassigned = income - planned;
  const split = plannedSplit();
  const pct = (n) => Math.round((n / income) * 100);
  const spent = spentByCategory();
  const rows = state.categories.map((c) => {
    const s = spent[c.id] || 0;
    const over = s > c.planned;
    const barPct = c.planned > 0 ? Math.min(100, (s / c.planned) * 100) : 0;
    return `<div class="budget-row" data-cat="${c.id}">
      <div class="cat"><b>${c.name}</b><small>${c.kind === "needs" ? "Need" : c.kind === "wants" ? "Want" : "Savings"} · spent ${money0(s)}</small></div>
      <div class="slider-cell"><input type="range" min="0" max="${Math.max(2500, c.planned * 2)}" step="5" value="${c.planned}" data-action="plan-slider" data-cat="${c.id}" aria-label="Planned ${c.name}"><div class="mini-bar"><i class="${over ? "over" : ""}" style="width:${barPct.toFixed(1)}%"></i></div></div>
      <div class="amt"><input type="number" min="0" step="5" value="${c.planned}" data-action="plan-input" data-cat="${c.id}" aria-label="Planned amount for ${c.name}"></div>
      <div class="spent-cell" style="text-align:right;font-variant-numeric:tabular-nums">${over ? `<span class="over">+$${Math.round(s - c.planned)} over</span>` : `<span class="good">$${Math.round(c.planned - s)} left</span>`}</div>
    </div>`;
  }).join("");
  return `${pageHead("The November budget.", "Every dollar gets a job before the month starts — that is the whole trick. Drag a slider or type an amount; the totals below move with it, and the change is saved on this device.")}
  <div class="grid grid-hero">
    <section class="card">
      <div class="card-head"><h2>Planned vs. spent</h2><span class="pill ${unassigned === 0 ? "green" : "gold"}">${unassigned === 0 ? "Every dollar assigned" : money0(unassigned) + " unassigned"}</span></div>
      ${rows}
      <p class="small muted" style="margin-top:12px">Planned ${money0(planned)} of ${money0(income)} income. Four categories ran over — dining out by the most, ${money0((spent.dining || 0) - (state.categories.find((c) => c.id === "dining")?.planned || 0))} — and the buffer absorbed it.</p>
    </section>
    <div class="grid" style="align-content:start">
      <section class="card tinted"><div class="card-head"><h2>The 50/30/20 check</h2></div>
        <p>Needs <b>${pct(split.needs)}%</b> · Wants <b>${pct(split.wants)}%</b> · Savings <b>${pct(split.savings)}%</b> of income.</p>
        <div class="split-viz"><span class="needs" style="width:${pct(split.needs)}%">${pct(split.needs)}%</span><span class="wants" style="width:${Math.max(8, pct(split.wants))}%">${pct(split.wants)}%</span><span class="saves" style="width:${Math.max(8, pct(split.savings))}%">${pct(split.savings)}%</span></div>
        <p class="small">The rule says 50% needs, 30% wants, 20% savings. This family runs needs-heavy — a mortgage and a car in a small town will do that — so wants stay lean and savings still clear 12%. <a href="#/calculators">Try the splitter →</a></p></section>
      <section class="card"><div class="card-head"><h2>Over budget? Fix it here</h2></div>
        <p class="small">Dining out, fun and groceries ran over this month. Three honest fixes, in order: cook the two planned takeout nights at home (saves about $60), pause the GreenCrate box ($32.55), and move the buffer's leftover into dining before December starts.</p>
        <p style="margin-bottom:0"><a class="btn ghost small" href="#/bills">Audit the subscriptions →</a></p></section>
    </div>
  </div>`;
}

export function renderTransactions(filter = {}) {
  const { q = "", cat = "all", size = "all" } = filter;
  const query = q.trim().toLowerCase();
  let rows = [...state.transactions].sort((a, b) => b.day - a.day || b.id - a.id);
  if (cat !== "all") rows = rows.filter((t) => t.category === cat);
  if (query) rows = rows.filter((t) => t.merchant.toLowerCase().includes(query) || (t.note || "").toLowerCase().includes(query));
  if (size === "big") rows = rows.filter((t) => t.amount >= 100);
  if (size === "small") rows = rows.filter((t) => t.amount < 100);
  const total = rows.reduce((s, t) => s + t.amount, 0);
  const options = state.categories.map((c) => `<option value="${c.id}" ${cat === c.id ? "selected" : ""}>${c.name}</option>`).join("");
  const items = rows.map((t) => `<li><span class="tx-name">${esc(t.merchant)}<small>Nov ${t.day} · ${categoryName(t.category)}${t.note ? ` · ${esc(t.note)}` : ""}</small></span><span class="money">${money(t.amount)}</span><button class="btn danger small" type="button" data-action="delete-tx" data-id="${t.id}">Delete</button></li>`).join("");
  return `${pageHead("The ledger.", state.transactions.length + " lines, every dollar the family spent in November. Search it, filter it, add a line — the budget and the dashboard move with it.")}
  <section class="card">
    <form class="toolbar" data-form="add-tx">
      <div class="field" style="flex:2 1 200px"><label for="tx-merchant">What was it?</label><input id="tx-merchant" name="merchant" required maxlength="80" placeholder="e.g. Northwind Groceries"></div>
      <div class="field"><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
      <div class="field"><label for="tx-category">Category</label><select id="tx-category" name="category">${state.categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></div>
      <div class="field"><label for="tx-day">Day</label><input id="tx-day" name="day" type="number" min="1" max="30" value="29"></div>
      <button class="btn" type="submit">Add to the ledger</button>
    </form>
    <div class="toolbar">
      <input type="search" placeholder="Search the ledger…" value="${esc(q)}" data-action="tx-search" aria-label="Search transactions">
      <select data-action="tx-cat" aria-label="Filter by category"><option value="all">All categories</option>${options}</select>
      <select data-action="tx-size" aria-label="Filter by size"><option value="all" ${size === "all" ? "selected" : ""}>Any size</option><option value="big" ${size === "big" ? "selected" : ""}>$100 and over</option><option value="small" ${size === "small" ? "selected" : ""}>Under $100</option></select>
      <span class="spacer"></span>
      <span class="small muted">${rows.length} lines · ${money(total)} shown · ${money0(totalSpent())} in all</span>
    </div>
    <ul class="tx-list">${items || `<li>Nothing matches — try a different search.</li>`}</ul>
  </section>`;
}

function calendarGrid() {
  const year = 2026;
  const month = 10; // November
  const firstDow = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = 30;
  const dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  let cells = dows.map((d) => `<div class="cal-dow">${d}</div>`).join("");
  for (let i = 0; i < firstDow; i++) cells += `<div class="cal-day empty"></div>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const todays = state.bills.filter((b) => b.due === day);
    const billsHtml = todays.map((b) => `<span class="bill ${b.paid ? "paid" : "due"}">${b.paid ? "✓" : "•"} ${esc(b.name.split(" — ")[0])} ${money0(b.amount)}</span>`).join("");
    cells += `<div class="cal-day ${day === HOUSEHOLD.dayToday ? "today" : ""}"><span class="dnum">${day}</span>${billsHtml}</div>`;
  }
  return `<div class="cal">${cells}</div>`;
}

export function renderBills() {
  const paid = state.bills.filter((b) => b.paid);
  const unpaid = unpaidBills();
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const rows = [...state.bills].sort((a, b) => a.due - b.due).map((b) => `<div class="bill-row">
      <div class="bill-main"><span class="bill-name"><b>${esc(b.name)}</b><small>Due Nov ${b.due} · ${esc(b.note)} · ${categoryName(b.category)}</small></span>
      <span class="money">${money(b.amount)}</span>
      <span class="pill ${b.paid ? "green" : "coral"}">${b.paid ? "Paid" : "Due"}</span></div>
      <div class="bill-actions">
      <button class="btn ghost small" type="button" data-action="toggle-bill" data-id="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button>
      <button class="btn danger small" type="button" data-action="delete-bill" data-id="${b.id}">Delete</button>
      </div>
    </div>`).join("");
  const subs = SUBSCRIPTIONS.map((s) => `<div class="bill-row"><span class="bill-name"><b>${esc(s.name)}</b><small>${esc(s.use)}</small></span><span class="money">${money(s.amount)}/mo</span><span class="pill ${s.keep ? "green" : "coral"}">${s.keep ? "Keep" : "Cancel"}</span></div>`).join("");
  const cancelSave = SUBSCRIPTIONS.filter((s) => !s.keep).reduce((sum, s) => sum + s.amount, 0);
  return `${pageHead("Bills & the month, at a glance.", `Twelve bills, ${money0(total)} scheduled, ${paid.length} already paid. The calendar shows when each one lands; the audit below it shows which subscriptions still earn their keep.`)}
  <div class="grid grid-hero">
    <section class="card"><div class="card-head"><h2>November 2026</h2><span class="pill ${unpaid.length ? "coral" : "green"}">${unpaid.length ? money0(unpaidBillsTotal()) + " still due" : "All paid"}</span></div>
      ${calendarGrid()}
      <p class="small muted" style="margin-top:10px">Today is Nov 29 — the gold outline. Dots are bills still due; ticks are paid.</p></section>
    <section class="card"><div class="card-head"><h2>Every bill</h2><span class="pill">${paid.length} of ${state.bills.length} paid</span></div>
      ${rows}
      <form class="form-row" data-form="add-bill" style="margin-top:14px">
        <div class="field" style="flex:2 1 160px"><label for="bill-name">New bill</label><input id="bill-name" name="name" required maxlength="80" placeholder="e.g. Piano tuning"></div>
        <div class="field"><label for="bill-amount">Amount ($)</label><input id="bill-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
        <div class="field"><label for="bill-due">Due day</label><input id="bill-due" name="due" type="number" min="1" max="30" value="30"></div>
        <button class="btn" type="submit">Add bill</button>
      </form></section>
  </div>
  <section class="card" style="margin-top:16px"><div class="card-head"><h2>Subscription audit</h2><span class="pill gold">Cancel 2, save ${money(cancelSave)}/mo</span></div>
    ${subs}
    <p style="margin-top:12px;margin-bottom:0">Cancelling <strong>FitLoop</strong> (${money(7.99)}) and <strong>GreenCrate</strong> (${money(32.55)}) saves <strong>${money(cancelSave)} a month — ${money0(cancelSave * 12)} a year</strong> — for things nobody used. The rest earn their keep: movie night, the commute soundtrack, the photo backup, the morning paper, Astrid's stars.</p></section>`;
}

export function renderGoals() {
  const totals = goalsTotal();
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    const remaining = Math.max(0, g.target - g.saved);
    return `<div class="card"><div class="card-head"><h3>${esc(g.name)}</h3><span class="pill gold">${Math.round(pct)}%</span></div>
      <p class="small muted">${esc(g.note)}</p>
      <div class="hero-number" style="font-size:32px">${money0(g.saved)}</div>
      <p class="small">of ${money0(g.target)} · ${money0(remaining)} to go</p>
      <div class="bar-track"><div class="bar-fill gold" style="display:block;width:${pct.toFixed(1)}%"></div></div>
      <form class="add-funds" data-form="add-funds" data-id="${g.id}">
        <input type="number" min="1" step="1" required name="amount" placeholder="$ amount" aria-label="Amount to add to ${esc(g.name)}">
        <button class="btn small" type="submit">Add funds</button>
      </form></div>`;
  }).join("");
  return `${pageHead("Goals: the harbor keeps what it is owed.", money0(totals.saved) + " saved toward " + money0(totals.target) + " across " + state.goals.length + " goals. Money moved to a goal is money the month cannot spend twice.")}
  <div class="grid grid-3">${cards}
    <div class="card tinted"><div class="card-head"><h3>Start a new goal</h3></div>
      <form data-form="add-goal">
        <div class="form-row" style="flex-direction:column;align-items:stretch">
          <div class="field"><label for="goal-name">What are we saving for?</label><input id="goal-name" name="name" required maxlength="60" placeholder="e.g. New bikes for both kids"></div>
          <div class="field"><label for="goal-target">Target ($)</label><input id="goal-target" name="target" type="number" min="1" step="1" required placeholder="500"></div>
          <button class="btn" type="submit">Add goal</button>
        </div>
      </form>
      <p class="small muted" style="margin-top:12px">The emergency fund comes first — six months of essentials, ${money0(12000 - 9400)} to go — then the cabin, then Christmas.</p></div>
  </div>`;
}

export function simulatePayoff(extraPerMonth) {
  // Snowball: minimums on everything, every spare dollar at the smallest balance.
  const debts = DEBTS.map((d) => ({ ...d }));
  let months = 0;
  let interest = 0;
  let guard = 0;
  while (debts.some((d) => d.balance > 0.005) && guard < 600) {
    guard++;
    months++;
    for (const d of debts) {
      if (d.balance > 0) interest += (d.balance * d.apr) / 100 / 12;
    }
    let extra = extraPerMonth;
    for (const d of debts) {
      if (d.balance <= 0) continue;
      const pay = Math.min(d.balance + (d.balance * d.apr) / 100 / 12, d.min);
      d.balance = Math.max(0, d.balance + (d.balance * d.apr) / 100 / 12 - pay);
    }
    const ordered = [...debts].sort((a, b) => a.balance - b.balance);
    for (const d of ordered) {
      if (extra <= 0 || d.balance <= 0) continue;
      const pay = Math.min(d.balance, extra);
      d.balance -= pay;
      extra -= pay;
    }
  }
  return { months, interest: Math.round(interest) };
}

export function renderCalculators() {
  const income = totalIncome();
  const split = plannedSplit();
  const payoff = simulatePayoff(480);
  const payoffNone = simulatePayoff(0);
  return `${pageHead("Calculators: ask the money questions.", "Four small tools, all live. Change a number and the answer changes — the same figures the rest of the site runs on.")}
  <div class="grid grid-2">
    <section class="card"><div class="card-head"><h2>The 50/30/20 splitter</h2></div>
      <div class="field"><label for="split-income">Monthly take-home pay ($)</label><input id="split-income" type="number" min="0" step="50" value="${income}" data-action="split-income"></div>
      <div id="split-result" style="margin-top:12px">
        <p>Needs (50%): <b class="money" id="split-needs">${money0(income * 0.5)}</b> · Wants (30%): <b class="money" id="split-wants">${money0(income * 0.3)}</b> · Savings (20%): <b class="money" id="split-saves">${money0(income * 0.2)}</b></p>
        <div class="split-viz"><span class="needs" style="width:50%">50%</span><span class="wants" style="width:30%">30%</span><span class="saves" style="width:20%">20%</span></div>
        <p class="small">This family's actual plan: needs ${money0(split.needs)} (${Math.round((split.needs / income) * 100)}%), wants ${money0(split.wants)} (${Math.round((split.wants / income) * 100)}%), savings ${money0(split.savings)} (${Math.round((split.savings / income) * 100)}%). Needs run high — the mortgage — so the family keeps wants lean instead of raiding savings.</p>
      </div></section>
    <section class="card"><div class="card-head"><h2>Debt snowball</h2><span class="pill coral">$${(DEBTS.reduce((s, d) => s + d.balance, 0)).toLocaleString("en-US")} owed</span></div>
      <p class="small">Two debts: the credit card (${money0(DEBTS[0].balance)} at ${DEBTS[0].apr}%) and the car loan (${money0(DEBTS[1].balance)} at ${DEBTS[1].apr}%). Minimums on both, every spare dollar at the smallest balance first.</p>
      <div class="field"><label for="snowball-extra">Extra payment each month ($)</label><input id="snowball-extra" type="number" min="0" step="10" value="480" data-action="snowball-extra"></div>
      <div class="calc-result" id="snowball-result">With <b>$480</b> extra a month, the family is debt-free in <b>${payoff.months} months</b> and pays <b>${money0(payoff.interest)}</b> in interest. Minimums only: <b>${payoffNone.months} months</b> and <b>${money0(payoffNone.interest)}</b> in interest — the extra <b>$480</b> saves <b>${money0(payoffNone.interest - payoff.interest)}</b>.</div></section>
    <section class="card"><div class="card-head"><h2>Emergency fund</h2></div>
      <p class="small">Target ${money0(12000)} — six months of essentials. Saved so far: ${money0(9400)}.</p>
      <div class="field"><label for="ef-monthly">Saving into it each month ($)</label><input id="ef-monthly" type="number" min="0" step="25" value="400" data-action="ef-monthly"></div>
      <div class="calc-result" id="ef-result">At <b>$400</b> a month, the fund is full in <b>${Math.ceil((12000 - 9400) / 400)} months</b> — around June 2027.</div></section>
    <section class="card"><div class="card-head"><h2>What if we cut dining out?</h2></div>
      <p class="small">Dining out ran ${money0(77)} over budget this month. Move the slider: every dollar cut here is a dollar that stays in the harbor.</p>
      <div class="field"><label for="whatif-cut">Cut dining out by ($/month)</label><input id="whatif-cut" type="range" min="0" max="287" step="5" value="60" data-action="whatif-cut"></div>
      <div class="calc-result" id="whatif-result">Cutting <b>$60</b> a month saves <b>$720 a year</b> — almost the whole water-heater goal, in one habit.</div></section>
  </div>`;
}

export function renderReports() {
  const spent = spentByCategory();
  const top = [...state.categories].sort((a, b) => (spent[b.id] || 0) - (spent[a.id] || 0)).slice(0, 6);
  const topRows = top.map((c) => `<div class="bar-row"><span>${c.name}</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${(((spent[c.id] || 0) / (spent[top[0].id] || 1)) * 100).toFixed(1)}%"></span></span><span class="nums">${money0(spent[c.id] || 0)}</span></div>`).join("");
  const worth = netWorth();
  const historyRows = [...HISTORY].reverse().map((h) => `<tr><td>${h.month} 2026</td><td class="num">${money0(h.income)}</td><td class="num">${money0(h.spent)}</td><td class="num ${h.income - h.spent >= 0 ? "good" : "over"}">${money0(h.income - h.spent)}</td></tr>`).join("");
  return `${pageHead("Reports: six months of the truth.", "Income against spending, the biggest categories, where the money comes from, and what the family is worth. Nothing here is a guess — it is the ledger, added up.")}
  <div class="grid grid-2">
    <section class="card"><div class="card-head"><h2>Income vs. spending</h2><span class="pill green">Saved every month</span></div>
      ${buildMonthBars(HISTORY)}
      <table style="margin-top:12px"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Kept</th></tr></thead><tbody>${historyRows}</tbody></table></section>
    <section class="card"><div class="card-head"><h2>Where November went</h2></div>${topRows}
      <p class="small muted" style="margin-top:10px">Housing is a third of everything, as it should be in a family that owns its roof. Transport is second — the car payment and insurance, not fuel.</p>
      <h3 style="margin-top:16px">Where it came from</h3>
      ${INCOME.map((i) => `<div class="bar-row"><span>${esc(i.source.split(" — ")[0])}</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${((i.amount / totalIncome()) * 100).toFixed(1)}%"></span></span><span class="nums">${money0(i.amount)} · ${Math.round((i.amount / totalIncome()) * 100)}%</span></div>`).join("")}</section>
  </div>
  <section class="card" style="margin-top:16px"><div class="card-head"><h2>Net worth: ${money0(worth.worth)}</h2><span class="pill green">+$7,550 in six months</span></div>
    <div class="grid grid-2">
      <div>${buildNetWorthLine(NET_WORTH.trend)}
        <p class="small muted">Net worth, June to November 2026. The house does most of the work; the savings habit does the rest.</p></div>
      <div>
        <table><thead><tr><th>What the family owns</th><th class="num">Value</th></tr></thead><tbody>
        ${NET_WORTH.assets.map((a) => `<tr><td>${esc(a.name)}</td><td class="num">${money0(a.amount)}</td></tr>`).join("")}
        <tr><td><b>Total assets</b></td><td class="num"><b>${money0(worth.assets)}</b></td></tr></tbody></table>
        <table style="margin-top:10px"><thead><tr><th>What the family owes</th><th class="num">Balance</th></tr></thead><tbody>
        ${NET_WORTH.debts.map((d) => `<tr><td>${esc(d.name)}</td><td class="num">${money0(d.amount)}</td></tr>`).join("")}
        <tr><td><b>Total debts</b></td><td class="num"><b>${money0(worth.debts)}</b></td></tr></tbody></table>
      </div>
    </div></section>`;
}
