let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let budget = localStorage.getItem("budget") || 0;
let chart;
let incomeChart;

// ADD EXPENSE
function addExpense() {
    let desc = document.getElementById("desc").value;
    let amount = document.getElementById("amount").value;
    let category = document.getElementById("category").value;
    let type = document.getElementById("type").value;
    let date = document.getElementById("date").value;

    if (desc === "" || amount === "") {
        alert("Enter all fields");
        return;
    }
    
   let expense = {
    desc,
    amount: Number(amount),
    category,
    type,
    date
};


    expenses.push(expense);
    localStorage.setItem("expenses", JSON.stringify(expenses));
    displayExpenses();
    drawChart();
    drawIncomeExpenseChart();
}

// DISPLAY
function displayExpenses(listData = expenses) {
    let list = document.getElementById("list"); // ✅ FIX
    list.innerHTML = "";

    let grouped = {};

    listData.forEach(exp => {
        if (!grouped[exp.date]) {
            grouped[exp.date] = [];
        }
        grouped[exp.date].push(exp);
    });

    for (let date in grouped) {
        let dateHeader = document.createElement("h3");
        dateHeader.innerText = "Date: " + date;
        list.appendChild(dateHeader);

        let dailyIncome = 0;
        let dailyExpense = 0;

        grouped[date].forEach(exp => {
            let li = document.createElement("li");

            li.innerHTML = `
            <span style="color:${exp.type === "income" ? "green" : "red"}">
            ${exp.desc} - ₹${exp.amount}
            </span> (${exp.category})
            <button onclick="deleteExpense(${expenses.indexOf(exp)})">🗑️</button>
            `;

            list.appendChild(li);

            if (exp.type === "income") {
                dailyIncome += exp.amount;
            } else {
                dailyExpense += exp.amount;
            }
        });

        let summary = document.createElement("p");
        summary.innerHTML = `
        Total Spent: ₹${dailyExpense} |
        Balance: ₹${dailyIncome - dailyExpense}
        `;
        list.appendChild(summary);
    }
}

// DELETE
function deleteExpense(index) {
    expenses.splice(index, 1);
    localStorage.setItem("expenses", JSON.stringify(expenses));
    displayExpenses();
    drawChart();
    drawIncomeExpenseChart();
}

// BUDGET
function setBudget() {
    budget = document.getElementById("budget").value;
    localStorage.setItem("budget", budget);
}

// BUDGET CHECK
function checkBudget(total) {
    let status = document.getElementById("status");

    if (budget == 0) return;

    if (total > budget) {
        status.innerText = "Overspending!";
        status.style.color = "red";
    } else {
        status.innerText = "Within Budget";
        status.style.color = "green";
    }
}

// SEARCH
function searchExpense() {
    let value = document.getElementById("search").value.toLowerCase();

    let filtered = expenses.filter(exp =>
        exp.desc.toLowerCase().includes(value) ||
        exp.category.toLowerCase().includes(value)
    );

    displayExpenses(filtered);
}

// CHART
function drawChart() {
    let categories = {
        Food: 0,
        Travel: 0,
        Shopping: 0,
        Salary: 0
    };

    expenses.forEach(exp => {
        if (categories[exp.category] !== undefined) {
            categories[exp.category] += exp.amount;
        }
    });

    let ctx = document.getElementById("chart").getContext("2d");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: Object.keys(categories),
            datasets: [{
                data: Object.values(categories)
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}


function drawIncomeExpenseChart() {
    let income = 0;
    let expenseTotal = 0;

    expenses.forEach(exp => {
        if (exp.type === "income") {
            income += exp.amount;
        } else {
            expenseTotal += exp.amount;
        }
    });

    let ctx = document.getElementById("incomeChart").getContext("2d");

    if (incomeChart) incomeChart.destroy();

    incomeChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Income", "Expense"],
            datasets: [{
                data: [income, expenseTotal],
                backgroundColor: ["green", "red"]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

   


// LOAD
displayExpenses();
drawChart();
drawIncomeExpenseChart();