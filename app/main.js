// Harbor & Home — the router and the answering of every control.
// One hash route per page; one delegated listener for clicks, inputs and
// submits, so no page needs its own wiring. Re-rendering a page after a
// change keeps every figure on the site in agreement.

import {
  state, money0, totalIncome, totalSpent, resetState,
  addTransaction, deleteTransaction, setBillPaid, addBill, deleteBill,
  setPlanned, addToGoal, addGoal, saveState,
} from "./store.js";
import {
  renderDashboard, renderBudget, renderTransactions, renderBills,
  renderGoals, renderCalculators, renderReports, simulatePayoff,
} from "./views.js";

const view = document.getElementById("view");
const ROUTES = {
  "": renderDashboard,
  dashboard: renderDashboard,
  budget: renderBudget,
  transactions: renderTransactions,
  bills: renderBills,
  goals: renderGoals,
  calculators: renderCalculators,
  reports: renderReports,
};

// The ledger keeps its own filter while the family is on that page.
let txFilter = { q: "", cat: "all", size: "all" };

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, "");
  return ROUTES[hash] ? hash : "";
}

function render() {
  const route = currentRoute();
  view.innerHTML =
    route === "transactions" ? renderTransactions(txFilter) : ROUTES[route]();
  document.querySelectorAll(".mainnav a").forEach((a) => {
    const target = a.getAttribute("href").replace(/^#\/?/, "") || "";
    a.classList.toggle("active", target === route || (target === "" && route === ""));
  });
}

function rerenderKeepSearchFocus() {
  const wasSearch = document.activeElement && document.activeElement.matches('[data-action="tx-search"]');
  render();
  if (wasSearch) {
    const box = view.querySelector('[data-action="tx-search"]');
    if (box) {
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    }
  }
}

window.addEventListener("hashchange", () => {
  window.scrollTo(0, 0);
  render();
});

// ---- Clicks: delete, mark paid, and the footer reset. ----
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (button && button.tagName === "BUTTON") {
    const action = button.dataset.action;
    const id = Number(button.dataset.id);
    if (action === "delete-tx" && deleteTransaction(id)) render();
    if (action === "toggle-bill") {
      const bill = state.bills.find((b) => b.id === id);
      if (bill && setBillPaid(id, !bill.paid)) render();
    }
    if (action === "delete-bill" && deleteBill(id)) render();
    return;
  }
  if (event.target.id === "reset-data") {
    if (window.confirm("Reset Harbor & Home to the November starting figures? Your changes will be gone.")) {
      resetState();
      txFilter = { q: "", cat: "all", size: "all" };
      render();
    }
  }
});

// ---- Inputs: sliders, filters and the live calculators. ----
document.addEventListener("input", (event) => {
  const el = event.target;
  const action = el.dataset.action;
  if (!action) return;

  if (action === "plan-slider") {
    const row = el.closest(".budget-row");
    const amountBox = row && row.querySelector('[data-action="plan-input"]');
    if (amountBox) amountBox.value = el.value;
    setPlanned(el.dataset.cat, Number(el.value));
  }
  if (action === "tx-search") {
    txFilter.q = el.value;
    rerenderKeepSearchFocus();
  }
  if (action === "split-income") {
    const income = Math.max(0, Number(el.value) || 0);
    const needs = document.getElementById("split-needs");
    const wants = document.getElementById("split-wants");
    const saves = document.getElementById("split-saves");
    if (needs) needs.textContent = money0(income * 0.5);
    if (wants) wants.textContent = money0(income * 0.3);
    if (saves) saves.textContent = money0(income * 0.2);
  }
  if (action === "snowball-extra") {
    const extra = Math.max(0, Number(el.value) || 0);
    const result = document.getElementById("snowball-result");
    if (result) {
      const withExtra = simulatePayoff(extra);
      const minimums = simulatePayoff(0);
      result.innerHTML = `With <b>$${extra}</b> extra a month, the family is debt-free in <b>${withExtra.months} months</b> and pays <b>${money0(withExtra.interest)}</b> in interest. Minimums only: <b>${minimums.months} months</b> and <b>${money0(minimums.interest)}</b> in interest — the extra <b>$${extra}</b> saves <b>${money0(minimums.interest - withExtra.interest)}</b>.`;
    }
  }
  if (action === "ef-monthly") {
    const monthly = Math.max(0, Number(el.value) || 0);
    const result = document.getElementById("ef-result");
    if (result && monthly > 0) {
      const months = Math.ceil((12000 - 9400) / monthly);
      result.innerHTML = `At <b>$${monthly}</b> a month, the fund is full in <b>${months} months</b> — around June 2027.`;
    } else if (result) {
      result.innerHTML = `Put something in each month — even $25 gets the fund full eventually.`;
    }
  }
  if (action === "whatif-cut") {
    const cut = Math.max(0, Number(el.value) || 0);
    const result = document.getElementById("whatif-result");
    if (result) {
      result.innerHTML = `Cutting <b>$${cut}</b> a month saves <b>$${(cut * 12).toLocaleString("en-US")} a year</b> — almost the whole water-heater goal, in one habit.`;
    }
  }
});

document.addEventListener("change", (event) => {
  const el = event.target;
  const action = el.dataset.action;
  if (!action) return;
  if (action === "plan-slider" || action === "plan-input") {
    setPlanned(el.dataset.cat, Number(el.value));
    render();
  }
  if (action === "tx-cat") {
    txFilter.cat = el.value;
    render();
  }
  if (action === "tx-size") {
    txFilter.size = el.value;
    render();
  }
});

// ---- Forms: add a transaction, a bill, funds, or a goal. ----
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!form.dataset || !form.dataset.form) return;
  event.preventDefault();
  const data = new FormData(form);
  const kind = form.dataset.form;
  if (kind === "add-tx") {
    addTransaction({
      day: data.get("day"),
      merchant: data.get("merchant"),
      category: data.get("category"),
      amount: data.get("amount"),
      note: "",
    });
    form.reset();
    const dayBox = form.querySelector('[name="day"]');
    if (dayBox) dayBox.value = "29";
  }
  if (kind === "add-bill") {
    addBill({ name: data.get("name"), amount: data.get("amount"), due: data.get("due") });
    form.reset();
  }
  if (kind === "add-funds") {
    addToGoal(Number(form.dataset.id), Number(data.get("amount")));
  }
  if (kind === "add-goal") {
    addGoal({ name: data.get("name"), target: data.get("target") });
    form.reset();
  }
  render();
});

saveState();
render();
