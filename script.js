const form = document.getElementById("expense-form");
const list = document.getElementById("expense-list");
const totalEl = document.getElementById("total-amount");
const filter = document.getElementById("filter-category");


async function init() {
    const { data: { session } } = await db.auth.getSession();

    if (!session) {
        window.location.href = "login.html";
        return;
    }

    document.getElementById("user-name").textContent =
        session.user.user_metadata.username || session.user.email;

    loadExpenses();
}


form.addEventListener("submit", async function(e) {
    e.preventDefault();

    // user_id is filled in by the database from the logged-in user.
    const { error } = await db.from("expenses").insert({
        name: document.getElementById("expense-name").value,
        amount: document.getElementById("expense-amount").value,
        category: document.getElementById("expense-category").value,
        date: document.getElementById("expense-date").value
    });

    if (error) {
        alert("❌ Could not add expense: " + error.message);
        return;
    }

    form.reset();
    loadExpenses();
});


async function loadExpenses() {
    let query = db.from("expenses")
        .select("id, name, amount, category, date")
        .order("date", { ascending: false })
        .order("id", { ascending: false });

    if (filter.value !== "All") {
        query = query.eq("category", filter.value);
    }

    const { data, error } = await query;

    if (error) {
        alert("❌ Could not load expenses: " + error.message);
        return;
    }

    display(data);
}


function display(data) {
    list.innerHTML = "";
    let total = 0;

    data.forEach(exp => {
        total += Number(exp.amount);

        const row = document.createElement("tr");

        // textContent (not innerHTML) so expense names can't inject HTML.
        [exp.name, "₹" + Number(exp.amount).toFixed(2), exp.category, exp.date].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const button = document.createElement("button");
        button.textContent = "Delete";
        button.addEventListener("click", () => deleteExpense(exp.id));

        const action = document.createElement("td");
        action.appendChild(button);
        row.appendChild(action);

        list.appendChild(row);
    });

    totalEl.textContent = total.toFixed(2);
}


async function deleteExpense(id) {
    if (!confirm("Delete this expense?")) return;

    const { error } = await db.from("expenses").delete().eq("id", id);

    if (error) {
        alert("❌ Delete failed: " + error.message);
        return;
    }

    loadExpenses();
}


filter.addEventListener("change", loadExpenses);


async function logout() {
    await db.auth.signOut({ scope: "local" });
    window.location.href = "login.html";
}


init();
