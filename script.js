const $ = id => document.getElementById(id);

const form = $("expense-form");
const editForm = $("edit-form");
const budgetForm = $("budget-form");

const now = new Date();
let month = new Date(now.getFullYear(), now.getMonth(), 1); // null means all time
let expenses = [];
let budget = null;
let editingId = null;
let latestLoad = 0;


/* Formatting */

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const money = value => rupees.format(value);

// Local YYYY-MM-DD. toISOString() would give the UTC day, which can be yesterday in India.
function isoDate(d) {
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}

function readableDate(iso) {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const sum = rows => rows.reduce((total, e) => total + Number(e.amount), 0);

function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    // textContent (not innerHTML) so expense names can't inject HTML.
    if (text !== undefined) el.textContent = text;
    return el;
}


/* Loading */

async function init() {
    const { data: { session } } = await db.auth.getSession();

    if (!session) {
        window.location.href = "login.html";
        return;
    }

    form.elements.date.value = isoDate(new Date());

    // The saved session can be out of date, so ask the server for the current budget.
    const [{ data }] = await Promise.all([db.auth.getUser(), loadExpenses()]);
    const user = data.user || session.user;
    $("user-name").textContent = user.user_metadata.username || user.email;
    budget = Number(user.user_metadata.monthly_budget) || null;
    renderOverview();
}


async function loadExpenses() {
    const load = ++latestLoad;
    const pageSize = 1000; // Supabase returns at most 1000 rows per request
    const rows = [];

    while (true) {
        let query = db.from("expenses")
            .select("id, name, amount, category, date")
            .order("date", { ascending: false })
            .order("id", { ascending: false })
            .range(rows.length, rows.length + pageSize - 1);

        if (month) {
            const next = new Date(month.getFullYear(), month.getMonth() + 1, 1);
            query = query.gte("date", isoDate(month)).lt("date", isoDate(next));
        }

        const { data, error } = await query;

        if (load !== latestLoad) return; // a newer request has replaced this one
        if (error) {
            $("status").textContent = "Could not load expenses: " + error.message;
            return;
        }

        rows.push(...data);
        if (data.length < pageSize) break;
    }

    $("status").textContent = "";
    expenses = rows;
    renderOverview();
    renderList();
}


/* Rendering */

function renderOverview() {
    const total = sum(expenses);

    $("period-label").textContent = month
        ? month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })
        : "All time";
    $("period-label").classList.toggle("all", !month);
    $("prev-month").hidden = $("next-month").hidden = !month;
    $("toggle-all").textContent = month ? "All time" : "By month";
    $("total-amount").textContent = money(total);

    $("budget-area").hidden = !month;
    $("budget-meter").hidden = !budget;
    $("edit-budget").textContent = budget ? "Change budget" : "Set budget";
    $("budget-text").textContent = !budget ? "No monthly budget"
        : total > budget ? `${money(total - budget)} over your ${money(budget)} budget`
        : `${money(budget - total)} left of ${money(budget)}`;
    if (budget) {
        $("budget-meter").classList.toggle("over", total > budget);
        $("budget-meter").firstElementChild.style.width = Math.min(100, total / budget * 100) + "%";
    }

    const totals = {};
    expenses.forEach(e => totals[e.category] = (totals[e.category] || 0) + Number(e.amount));
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);

    $("breakdown").replaceChildren(...sorted.map(([category, amount]) => {
        const item = element("li");
        const row = element("div", "row");
        row.append(
            element("span", "", category),
            element("span", "amount", `${money(amount)} (${Math.round(amount / total * 100)}%)`)
        );
        const bar = element("div", "bar");
        bar.style.width = amount / sorted[0][1] * 100 + "%";
        item.append(row, bar);
        return item;
    }));
}


function visibleExpenses() {
    const category = $("filter-category").value;
    const text = $("search").value.trim().toLowerCase();

    return expenses.filter(e =>
        (category === "All" || e.category === category) &&
        e.name.toLowerCase().includes(text));
}


function renderList() {
    const rows = visibleExpenses();

    $("expense-list").replaceChildren(...rows.map(e => {
        const row = element("tr");

        const edit = element("button", "small", "Edit");
        edit.type = "button";
        edit.setAttribute("aria-label", "Edit " + e.name);
        edit.addEventListener("click", () => openEdit(e));

        const remove = element("button", "small danger", "Delete");
        remove.type = "button";
        remove.setAttribute("aria-label", "Delete " + e.name);
        remove.addEventListener("click", () => deleteExpense(e));

        const actions = element("td", "actions");
        actions.append(edit, remove);

        row.append(
            element("td", "date", readableDate(e.date)),
            element("td", "name", e.name),
            element("td", "category", e.category),
            element("td", "money", money(e.amount)),
            actions
        );
        return row;
    }));

    $("expense-table").hidden = rows.length === 0;
    $("export").disabled = rows.length === 0;
    $("empty").hidden = rows.length > 0;
    $("empty").textContent = expenses.length ? "No expenses match your search."
        : month ? "Nothing recorded for this month yet."
        : "Nothing recorded yet. Add your first expense above.";
}


/* Adding, editing, deleting */

function readExpense(f) {
    return {
        name: f.elements.name.value.trim(),
        amount: f.elements.amount.value,
        category: f.elements.category.value,
        date: f.elements.date.value
    };
}

// Runs a save with the submit button disabled, so a double click can't save twice.
async function whileSaving(f, save) {
    const button = f.querySelector("[type=submit]");
    button.disabled = true;
    try {
        return await save();
    } finally {
        button.disabled = false;
    }
}

// Move to the month of a saved expense so it never seems to disappear.
function showMonthOf(date) {
    if (month) month = new Date(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, 1);
}


form.addEventListener("submit", async function(e) {
    e.preventDefault();
    const expense = readExpense(form);

    // user_id is filled in by the database from the logged-in user.
    const { error } = await whileSaving(form, () => db.from("expenses").insert(expense));

    if (error) {
        $("status").textContent = "Could not add expense: " + error.message;
        return;
    }

    form.elements.name.value = "";
    form.elements.amount.value = "";
    form.elements.name.focus();
    showMonthOf(expense.date);
    loadExpenses();
});


function openEdit(expense) {
    editingId = expense.id;
    ["name", "amount", "category", "date"].forEach(key => editForm.elements[key].value = expense[key]);
    editForm.querySelector(".status").textContent = "";
    $("edit-dialog").showModal();
}


editForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    const expense = readExpense(editForm);

    const { error } = await whileSaving(editForm, () =>
        db.from("expenses").update(expense).eq("id", editingId));

    if (error) {
        editForm.querySelector(".status").textContent = "Could not save: " + error.message;
        return;
    }

    $("edit-dialog").close();
    showMonthOf(expense.date);
    loadExpenses();
});


async function deleteExpense(expense) {
    if (!confirm(`Delete "${expense.name}"?`)) return;

    const { error } = await db.from("expenses").delete().eq("id", expense.id);

    if (error) {
        $("status").textContent = "Could not delete: " + error.message;
        return;
    }

    loadExpenses();
}


/* Budget (saved with the user's account) */

$("edit-budget").addEventListener("click", function() {
    budgetForm.elements.budget.value = budget || "";
    budgetForm.querySelector(".status").textContent = "";
    $("budget-dialog").showModal();
});


budgetForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    const value = Number(budgetForm.elements.budget.value) || null;

    const { error } = await whileSaving(budgetForm, () =>
        db.auth.updateUser({ data: { monthly_budget: value } }));

    if (error) {
        budgetForm.querySelector(".status").textContent = "Could not save: " + error.message;
        return;
    }

    budget = value;
    $("budget-dialog").close();
    renderOverview();
});


/* Export */

$("export").addEventListener("click", function() {
    const quote = value => {
        let text = String(value);
        // Stop spreadsheets from running a name like "=1+1" as a formula.
        if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
        return '"' + text.replaceAll('"', '""') + '"';
    };
    const lines = [["Date", "Name", "Category", "Amount"]]
        .concat(visibleExpenses().map(e => [e.date, e.name, e.category, e.amount]))
        .map(row => row.map(quote).join(","));

    const link = document.createElement("a");
    // The leading \ufeff makes Excel read the file as UTF-8.
    link.href = URL.createObjectURL(new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv" }));
    link.download = `expenses-${month ? isoDate(month).slice(0, 7) : "all"}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});


/* Navigation */

function moveMonth(step) {
    month = new Date(month.getFullYear(), month.getMonth() + step, 1);
    loadExpenses();
}

$("prev-month").addEventListener("click", () => moveMonth(-1));
$("next-month").addEventListener("click", () => moveMonth(1));
$("toggle-all").addEventListener("click", function() {
    const today = new Date();
    month = month ? null : new Date(today.getFullYear(), today.getMonth(), 1);
    loadExpenses();
});

$("search").addEventListener("input", renderList);
$("filter-category").addEventListener("change", renderList);

document.querySelectorAll("[data-close]").forEach(button =>
    button.addEventListener("click", () => button.closest("dialog").close()));

$("logout").addEventListener("click", async function() {
    await db.auth.signOut({ scope: "local" });
    window.location.href = "login.html";
});


init();
