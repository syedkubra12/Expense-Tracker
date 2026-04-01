// ── State ──────────────────────────────────────────────
let transactions = JSON.parse(localStorage.getItem("exp_tx") || "[]");
let filter = "all";

// ── Helpers ────────────────────────────────────────────
const fmt = (n) =>
  "₹" +
  Math.abs(n).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const today = () => new Date().toISOString().slice(0, 10);
const escHtml = (s) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function save() {
  localStorage.setItem("exp_tx", JSON.stringify(transactions));
}

// ── Add Transaction ────────────────────────────────────
function addTransaction() {
  const desc = document.getElementById("desc").value.trim();
  const amt = parseFloat(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const cat = document.getElementById("category").value;

  // Validation — flash red border if invalid
  if (!desc || isNaN(amt) || amt <= 0) {
    const form = document.querySelector(".form-section");
    form.style.borderColor = "var(--expense)";
    setTimeout(() => {
      form.style.borderColor = "";
    }, 600);
    return;
  }

  transactions.unshift({
    id: Date.now(),
    desc,
    amt,
    type,
    cat,
    date: today(),
  });

  save();

  // Clear inputs
  document.getElementById("desc").value = "";
  document.getElementById("amount").value = "";

  render();
}

// ── Delete Transaction ─────────────────────────────────
function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  save();
  render();
}

// ── Clear All ──────────────────────────────────────────
function clearAll() {
  if (!transactions.length) return;
  if (confirm("Clear all transactions?")) {
    transactions = [];
    save();
    render();
  }
}

// ── Filter Tabs ────────────────────────────────────────
function setFilter(f, el) {
  filter = f;
  document
    .querySelectorAll(".tab")
    .forEach((t) => t.classList.remove("active"));
  el.classList.add("active");
  render();
}

// ── Render ─────────────────────────────────────────────
function render() {
  updateSummary();
  updateChart();
  updateList();
}

function updateSummary() {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amt, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amt, 0);
  const balance = income - expense;

  document.getElementById("total-income").textContent = fmt(income);
  document.getElementById("total-expense").textContent = fmt(expense);

  const balEl = document.getElementById("balance");
  balEl.textContent = (balance < 0 ? "-" : "") + fmt(balance);
  balEl.style.color =
    balance < 0
      ? "var(--expense)"
      : balance > 0
        ? "var(--income)"
        : "var(--accent)";
}

function updateChart() {
  // Group expense amounts by category
  const catData = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      catData[t.cat] = (catData[t.cat] || 0) + t.amt;
    });

  const chartEl = document.getElementById("chart-bars");
  const maxVal = Math.max(...Object.values(catData), 1);

  if (!Object.keys(catData).length) {
    chartEl.innerHTML = '<div class="no-data">No expense data yet</div>';
    return;
  }

  chartEl.innerHTML = Object.entries(catData)
    .map(
      ([cat, val]) => `
    <div class="bar-wrap">
      <div class="bar expense-bar"
           style="height:${(val / maxVal) * 70}px"
           title="${cat}: ${fmt(val)}">
      </div>
      <div class="bar-label">${cat.slice(0, 5)}</div>
    </div>
  `,
    )
    .join("");
}

function updateList() {
  const listEl = document.getElementById("tx-list");
  const visible =
    filter === "all"
      ? transactions
      : transactions.filter((t) => t.type === filter);

  if (!visible.length) {
    listEl.innerHTML = `
      <div class="empty">
        <div class="empty-icon">📭</div>
        No transactions yet.<br>Add one above!
      </div>`;
    return;
  }

  listEl.innerHTML = visible
    .map(
      (t) => `
    <div class="tx-item">
      <div class="tx-dot ${t.type}"></div>
      <div class="tx-desc">${escHtml(t.desc)}</div>
      <div class="tx-cat">${t.cat}</div>
      <div class="tx-date">${t.date}</div>
      <div class="tx-amount ${t.type}">
        ${t.type === "income" ? "+" : "−"}${fmt(t.amt)}
      </div>
      <button class="btn-delete" onclick="deleteTransaction(${t.id})" title="Delete">✕</button>
    </div>
  `,
    )
    .join("");
}

// ── Init ───────────────────────────────────────────────
render();
