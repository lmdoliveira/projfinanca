const tbody = document.querySelector("tbody");
const descItem = document.querySelector("#desc");
const amountInput = document.querySelector("#amount");
const typeSelect = document.querySelector("#type");
const btnNew = document.querySelector("#btnNew");

const incomes = document.querySelector(".incomes");
const expenses = document.querySelector(".expenses");
const total = document.querySelector(".total");

const monthSelect = document.querySelector("#month");
const yearSelect = document.querySelector("#year");

let items = [];

/* =========================
   MESES E ANOS
========================= */

const months = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

// Preencher meses
months.forEach((month, index) => {
  const option = document.createElement("option");
  option.value = index + 1;
  option.textContent = month;
  monthSelect.appendChild(option);
});

// Preencher anos
for (let year = 2020; year <= 2035; year++) {
  const option = document.createElement("option");
  option.value = year;
  option.textContent = year;
  yearSelect.appendChild(option);
}

// Selecionar mês e ano atuais
const today = new Date();
monthSelect.value = today.getMonth() + 1;
yearSelect.value = today.getFullYear();

/* =========================
   BANCO DE DADOS (LocalStorage)
========================= */

function getDB() {
  return JSON.parse(localStorage.getItem("finance_db")) || {};
}

function setDB(db) {
  localStorage.setItem("finance_db", JSON.stringify(db));
}

function getCurrentKey() {
  const month = String(monthSelect.value).padStart(2, "0");
  const year = yearSelect.value;
  return `${year}-${month}`;
}

/* =========================
   ADICIONAR ITEM
========================= */

btnNew.addEventListener("click", () => {
  if (!descItem.value.trim() || !amountInput.value) {
    alert("Preencha todos os campos");
    return;
  }

  const db = getDB();
  const key = getCurrentKey();

  if (!db[key]) db[key] = [];

  db[key].push({
    desc: descItem.value.trim(),
    amount: Number(amountInput.value),
    type: typeSelect.value
  });

  setDB(db);

  descItem.value = "";
  amountInput.value = "";

  loadItems();
});

/* =========================
   CARREGAR ITENS DO MÊS
========================= */

function loadItems() {
  const db = getDB();
  const key = getCurrentKey();

  items = db[key] || [];
  tbody.innerHTML = "";

  items.forEach((item, index) => insertItem(item, index));
  updateTotals();
}

/* =========================
   INSERIR ITEM NA TABELA
========================= */

function insertItem(item, index) {
  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td>${item.desc}</td>
    <td>R$ ${item.amount.toFixed(2)}</td>
    <td class="columnType">
      ${
        item.type === "Entrada"
          ? '<i class="bx bxs-chevron-up-circle income"></i>'
          : '<i class="bx bxs-chevron-down-circle expense"></i>'
      }
    </td>
    <td>
      <button class="btnDelete" data-index="${index}">
        <i class="bx bx-trash"></i>
      </button>
    </td>
  `;

  tr.querySelector(".btnDelete").addEventListener("click", () => {
    removeItem(index);
  });

  tbody.appendChild(tr);
}

/* =========================
   REMOVER ITEM
========================= */

function removeItem(index) {
  const db = getDB();
  const key = getCurrentKey();

  db[key].splice(index, 1);
  setDB(db);

  loadItems();
}

/* =========================
   ATUALIZAR TOTAIS
========================= */

function updateTotals() {
  const income = items
    .filter(item => item.type === "Entrada")
    .reduce((acc, item) => acc + item.amount, 0);

  const expense = items
    .filter(item => item.type === "Saída")
    .reduce((acc, item) => acc + item.amount, 0);

  incomes.textContent = income.toFixed(2);
  expenses.textContent = expense.toFixed(2);
  total.textContent = (income - expense).toFixed(2);
}

/* =========================
   EVENTOS DE MÊS E ANO
========================= */

monthSelect.addEventListener("change", loadItems);
yearSelect.addEventListener("change", loadItems);

/* =========================
   INICIALIZA
========================= */

loadItems();