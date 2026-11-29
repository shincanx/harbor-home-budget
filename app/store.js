// Harbor & Home — the household's money, held in this browser only.
// Seed data loads once; every change the family makes (a new transaction, a
// bill marked paid, money added to a goal, a budget slider moved) is saved to
// localStorage under one key and survives reloads. Nothing leaves the device.

import {
  HOUSEHOLD, INCOME, CATEGORIES, TRANSACTIONS, BILLS, SUBSCRIPTIONS,
  GOALS, HISTORY, NET_WORTH, DEBTS, PAYDAYS,
} from "./data.js";

const STORAGE_KEY = "harbor-home-budget-v1";

export const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money0 = (n) => "$" + Math.round(n).toLocaleString("en-US");

function seedState() {
  return {
    categories: CATEGORIES.map((c) => ({ ...c })),
    transactions: TRANSACTIONS.map(([day, merchant, category, amount, note], i) => ({
      id: i + 1, day, merchant, category, amount, note: note || "",
    })),
    bills: BILLS.map((b, i) => ({ ...b, id: i + 1 })),
    goals: GOALS.map((g, i) => ({ ...g, id: i + 1 })),
    nextTxId: TRANSACTIONS.length + 1,
    nextGoalId: GOALS.length + 1,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) {
      return seedState();
    }
    return parsed;
  } catch {
    return seedState();
  }
}

export let state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A full or blocked store just means changes last for this visit.
  }
}

export function resetState() {
  state = seedState();
  saveState();
}

// ---- Derived figures: everything the pages show comes from here. ----

export function totalIncome() {
  return INCOME.reduce((sum, row) => sum + row.amount, 0);
}

export function totalPlanned() {
  return state.categories.reduce((sum, c) => sum + c.planned, 0);
}

export function totalSpent() {
  return state.transactions.reduce((sum, t) => sum + t.amount, 0);
}

export function totalSaved() {
  const savings = state.categories.find((c) => c.id === "savings");
  return savings ? savings.spent : 0;
}

export function moneyLeft() {
  return totalIncome() - totalSpent();
}

export function unpaidBills() {
  return state.bills.filter((b) => !b.paid);
}

export function unpaidBillsTotal() {
  return unpaidBills().reduce((sum, b) => sum + b.amount, 0);
}

export function afterBillsLeft() {
  return moneyLeft() - unpaidBillsTotal();
}

export function categoryById(id) {
  return state.categories.find((c) => c.id === id);
}

export function categoryName(id) {
  const found = categoryById(id);
  return found ? found.name : id;
}

/** Needs / wants / savings split of the planned budget, for the 50/30/20 check. */
export function plannedSplit() {
  const split = { needs: 0, wants: 0, savings: 0 };
  for (const c of state.categories) split[c.kind] += c.planned;
  return split;
}

export function spentByCategory() {
  const totals = {};
  for (const c of state.categories) totals[c.id] = 0;
  for (const t of state.transactions) {
    if (totals[t.category] === undefined) totals[t.category] = 0;
    totals[t.category] += t.amount;
  }
  return totals;
}

export function goalsTotal() {
  return {
    saved: state.goals.reduce((sum, g) => sum + g.saved, 0),
    target: state.goals.reduce((sum, g) => sum + g.target, 0),
  };
}

export function netWorth() {
  const assets = NET_WORTH.assets.reduce((sum, a) => sum + a.amount, 0);
  const debts = NET_WORTH.debts.reduce((sum, d) => sum + d.amount, 0);
  return { assets, debts, worth: assets - debts };
}

export function daysLeftInMonth() {
  return HOUSEHOLD.daysInMonth - HOUSEHOLD.dayToday + 1;
}

export function nextPayday() {
  return PAYDAYS[0];
}

// ---- Mutations: every control on the site goes through one of these. ----

export function addTransaction({ day, merchant, category, amount, note }) {
  const tx = {
    id: state.nextTxId++,
    day: Math.max(1, Math.min(30, Number(day) || HOUSEHOLD.dayToday)),
    merchant: String(merchant || "Untitled").slice(0, 80),
    category,
    amount: Math.round(Number(amount) * 100) / 100,
    note: String(note || "").slice(0, 120),
  };
  state.transactions.push(tx);
  const cat = categoryById(category);
  if (cat) cat.spent = Math.round((cat.spent + tx.amount) * 100) / 100;
  saveState();
  return tx;
}

export function deleteTransaction(id) {
  const index = state.transactions.findIndex((t) => t.id === id);
  if (index === -1) return false;
  const [removed] = state.transactions.splice(index, 1);
  const cat = categoryById(removed.category);
  if (cat) cat.spent = Math.round((cat.spent - removed.amount) * 100) / 100;
  saveState();
  return true;
}

export function setBillPaid(id, paid) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paid = paid;
  saveState();
  return true;
}

export function addBill({ name, amount, due }) {
  const bill = {
    id: state.bills.length + 1,
    name: String(name || "New bill").slice(0, 80),
    amount: Math.round(Number(amount) * 100) / 100,
    due: Math.max(1, Math.min(30, Number(due) || 1)),
    paid: false,
    note: "Added by the family",
    category: "buffer",
  };
  state.bills.push(bill);
  saveState();
  return bill;
}

export function deleteBill(id) {
  const index = state.bills.findIndex((b) => b.id === id);
  if (index === -1) return false;
  state.bills.splice(index, 1);
  saveState();
  return true;
}

export function setPlanned(categoryId, planned) {
  const cat = categoryById(categoryId);
  if (!cat) return false;
  cat.planned = Math.max(0, Math.round(Number(planned) || 0));
  saveState();
  return true;
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.round((goal.saved + Number(amount)) * 100) / 100;
  saveState();
  return true;
}

export function addGoal({ name, target }) {
  const goal = {
    id: state.nextGoalId++,
    name: String(name || "New goal").slice(0, 60),
    saved: 0,
    target: Math.max(1, Math.round(Number(target) || 100)),
    note: "Added by the family",
  };
  state.goals.push(goal);
  saveState();
  return goal;
}

export { HOUSEHOLD, INCOME, SUBSCRIPTIONS, HISTORY, NET_WORTH, DEBTS, PAYDAYS };
