
// Get HTML elements
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

const search = document.getElementById("search");
const filter = document.getElementById("filter");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Set today's date
date.value = new Date().toLocaleDateString("en-CA");

// Add transaction
form.addEventListener("submit", function(e) {

    e.preventDefault();

    const desc = description.value.trim();
    const amt = Number(amount.value);
    const transType = type.value;
    const cat = category.value;
    const transDate = date.value;

    // Form validation
    if (!desc || !amount.value || !cat || !transDate) {
        errorMessage.textContent = "Please fill all the fields!";
        return;
    }

    if (!Number.isFinite(amt) || amt <= 0) {
        errorMessage.textContent = "Amount must be greater than zero!";
        return;
    }

    errorMessage.textContent = "";

    const transaction = {
        id: Date.now(),
        description: desc,
        amount: amt,
        type: transType,
        category: cat,
        date: transDate
    };

    transactions.push(transaction);

    saveData();
    updateDisplay();

    form.reset();
    date.value = new Date().toLocaleDateString("en-CA");
});

// Save data in Local Storage
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Update summary and transaction list
function updateDisplay() {

    const income = transactions
        .filter(t => t.type === "Income")
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === "Expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const currentBalance = income - expense;

    totalIncome.textContent = "₹" + income.toFixed(2);
    totalExpense.textContent = "₹" + expense.toFixed(2);
    balance.textContent = "₹" + currentBalance.toFixed(2);

    displayTransactions();
}

// Display transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    const keyword = search.value.toLowerCase();
    const selectedFilter = filter.value;

    const filtered = transactions.filter(t => {

        const matchesSearch =
            t.description.toLowerCase().includes(keyword) ||
            t.category.toLowerCase().includes(keyword);

        const matchesType =
            selectedFilter === "All" ||
            t.type === selectedFilter;

        return matchesSearch && matchesType;
    });

    if (filtered.length === 0) {
        transactionList.innerHTML =
            '<p class="empty">No transactions found!</p>';
        return;
    }

    filtered.slice().reverse().forEach(t => {

        const item = document.createElement("div");
        item.className = "transaction " +
            t.type.toLowerCase();

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = t.description;

        const info = document.createElement("p");
        info.textContent =
            t.category + " | " + t.date;

        details.append(title, info);

        const value = document.createElement("strong");
        const sign = t.type === "Income" ? "+" : "-";

        value.textContent =
            sign + "₹" + t.amount.toFixed(2);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(t.id);
        });

        item.append(details, value, deleteButton);

        transactionList.appendChild(item);
    });
}

// Delete transaction
function deleteTransaction(id) {

    transactions = transactions.filter(
        t => t.id !== id
    );

    saveData();
    updateDisplay();
}

// Search transactions
search.addEventListener("input", displayTransactions);

// Filter transactions
filter.addEventListener("change", displayTransactions);

// Dark / Light mode
const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const darkMode = document.body.classList.contains("dark");

    themeBtn.textContent = darkMode
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    localStorage.setItem("darkMode", darkMode);
});

// Restore theme
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️ Light Mode";
}

// Export CSV
document.getElementById("exportBtn")
.addEventListener("click", function() {

    if (transactions.length === 0) {
        alert("No transactions to export!");
        return;
    }

    const rows = [
        ["Description", "Amount", "Type", "Category", "Date"],

        ...transactions.map(t => [
            t.description,
            t.amount,
            t.type,
            t.category,
            t.date
        ])
    ];

    const csv = rows.map(row =>
        row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(",")
    ).join("\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// Initial display
updateDisplay();
