// ============================================================
// Ledger — personal expense tracker
// Plain JS, no frameworks, no build step. All data persists in
// localStorage, since this is a static site with no backend.
// ============================================================

const STORAGE_KEY = "ledger.transactions";

/** @type {{id:string, desc:string, amount:number, type:'income'|'expense', category:string, date:string}[]} */
let transactions = loadTransactions();
let activeFilter = "all";
let selectedType = "expense";

// ---------- Storage ----------
function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to load transactions:", e);
    return [];
  }
}

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (e) {
    console.error("Failed to save transactions:", e);
  }
}

// ---------- Helpers ----------
function formatCurrency(n) {
  const sign = n < 0 ? "-" : "";
  return `${sign}\u20b9${Math.abs(n).toFixed(2)}`;
}

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---------- Rendering ----------
function render() {
  renderBalance();
  renderLedger();
  renderBreakdown();
}

function renderBalance() {
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  const balanceEl = document.getElementById("balanceAmount");
  balanceEl.textContent = formatCurrency(balance);
  balanceEl.classList.toggle("negative", balance < 0);

  document.getElementById("totalIncome").textContent = formatCurrency(income);
  document.getElementById("totalExpense").textContent = formatCurrency(expense);
}

function renderLedger() {
  const ledgerEl = document.getElementById("ledger");
  const filtered = transactions
    .filter(t => activeFilter === "all" || t.type === activeFilter)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  if (filtered.length === 0) {
    ledgerEl.innerHTML = `<div class="ledger-empty">No entries yet. Add your first transaction above.</div>`;
    return;
  }

  ledgerEl.innerHTML = filtered.map(t => `
    <div class="ledger-row" data-id="${t.id}">
      <span class="ledger-date">${formatDate(t.date)}</span>
      <span class="ledger-desc">${escapeHtml(t.desc)}</span>
      <span class="ledger-cat">${escapeHtml(t.category)}</span>
      <span class="ledger-leader"></span>
      <span class="ledger-amount ${t.type}">${t.type === "expense" ? "-" : "+"}${formatCurrency(t.amount).replace("-", "")}</span>
      <button class="ledger-delete" aria-label="Delete entry" data-id="${t.id}">✕</button>
    </div>
  `).join("");
}

function renderBreakdown() {
  const expenses = transactions.filter(t => t.type === "expense");
  const section = document.getElementById("breakdownSection");
  const barsEl = document.getElementById("breakdownBars");

  if (expenses.length === 0) {
    section.style.display = "none";
    return;
  }
  section.style.display = "block";

  const totals = {};
  expenses.forEach(t => { totals[t.category] = (totals[t.category] || 0) + t.amount; });
  const max = Math.max(...Object.values(totals));
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  barsEl.innerHTML = sorted.map(([cat, amt]) => `
    <div class="bar-row">
      <div class="bar-row-head"><span>${escapeHtml(cat)}</span><span>${formatCurrency(amt)}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${(amt / max * 100).toFixed(1)}%"></div></div>
    </div>
  `).join("");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ---------- Event handlers ----------
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("date").valueAsDate = new Date();

  // Type toggle (income / expense)
  document.querySelectorAll(".type-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".type-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedType = btn.dataset.type;
    });
  });

  // Filter buttons
  document.querySelectorAll(".ledger-filter").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ledger-filter").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderLedger();
    });
  });

  // Add transaction
  document.getElementById("entryForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const desc = document.getElementById("desc").value.trim();
    const amount = parseFloat(document.getElementById("amount").value);
    const date = document.getElementById("date").value;
    const category = document.getElementById("category").value;

    if (!desc || !amount || amount <= 0 || !date) return;

    transactions.push({ id: uid(), desc, amount, type: selectedType, category, date });
    saveTransactions();
    render();

    e.target.reset();
    document.getElementById("date").valueAsDate = new Date();
  });

  // Delete transaction (event delegation)
  document.getElementById("ledger").addEventListener("click", (e) => {
    const btn = e.target.closest(".ledger-delete");
    if (!btn) return;
    transactions = transactions.filter(t => t.id !== btn.dataset.id);
    saveTransactions();
    render();
  });

  render();
});
