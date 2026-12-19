
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "../styles/Reports.css";

function Reports() {
    const today = new Date();

    const [month, setMonth] = useState(
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`
    );

    const [incomes, setIncomes] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [savings, setSavings] = useState([]);
    const [allocations, setAllocations] = useState([]);
    const [budgets, setBudgets] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchReportData() {
            try {
                setLoading(true);
                setError("");

                const [
                    incomeResponse,
                    expenseResponse,
                    savingResponse,
                    allocationResponse,
                    budgetResponse
                ] = await Promise.all([
                    api.get("/incomes"),
                    api.get("/expenses"),
                    api.get("/savings"),
                    api.get("/allocations"),
                    api.get("/monthly-budgets")
                ]);

                setIncomes(Array.isArray(incomeResponse.data) ? incomeResponse.data : []);
                setExpenses(Array.isArray(expenseResponse.data) ? expenseResponse.data : []);
                setSavings(Array.isArray(savingResponse.data) ? savingResponse.data : []);
                setAllocations(Array.isArray(allocationResponse.data) ? allocationResponse.data : []);
                setBudgets(Array.isArray(budgetResponse.data) ? budgetResponse.data : []);

            } catch (err) {
                console.error("Failed to load reports:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load report data. Check your backend connection."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchReportData();
    }, []);

    const [selectedYear, selectedMonth] = month.split("-").map(Number);

    function belongsToSelectedMonth(record) {
        if (!record.date) return false;

        const date = String(record.date);

        return (
            Number(date.slice(0, 4)) === selectedYear &&
            Number(date.slice(5, 7)) === selectedMonth
        );
    }
    const monthIncomes = incomes.filter(belongsToSelectedMonth);

    const monthExpenses = expenses.filter(belongsToSelectedMonth);

    const monthSavings = savings.filter(belongsToSelectedMonth);

    const totalIncome = monthIncomes.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );

    const totalExpenses = monthExpenses.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );

    const totalSavings = monthSavings.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );

    const remainingBalance = totalIncome - totalExpenses - totalSavings;

    const selectedBudget = budgets.find(
        (budget) =>
            Number(budget.month) === selectedMonth &&
            Number(budget.year) === selectedYear
    );

    const budgetAllocations = selectedBudget
        ? allocations.filter(
            (allocation) =>
                String(allocation.monthlyBudgetId) === String(selectedBudget.id)
        )
        : [];

    const totalAllocated = budgetAllocations.reduce(
        (total, allocation) => total + Number(allocation.amount || 0),
        0
    );

    const categoryBreakdown = Object.values(
        monthExpenses.reduce((groups, expense) => {
            const category = expense.category || "Uncategorized";

            if (!groups[category]) {
                groups[category] = {
                    name: category,
                    amount: 0
                };
            }

            groups[category].amount += Number(expense.amount || 0);

            return groups;
        }, {})
    ).sort((a, b) => b.amount - a.amount);

    const incomeBreakdown = Object.values(
        monthIncomes.reduce((groups, income) => {
            const source = income.source || "Other";

            if (!groups[source]) {
                groups[source] = {
                    name: source,
                    amount: 0
                };
            }

            groups[source].amount += Number(income.amount || 0);

            return groups;
        }, {})
    ).sort((a, b) => b.amount - a.amount);

    const monthlyTrend = useMemo(() => {
        const [year, selected] = month.split("-").map(Number);

        return Array.from({ length: 6 }, (_, index) => {
            const date = new Date(year, selected - 1 - (5 - index), 1);
            const trendYear = date.getFullYear();
            const trendMonth = date.getMonth() + 1;

            const matchesMonth = (record) => {
                if (!record.date) return false;

                const recordDate = String(record.date);

                return (
                    Number(recordDate.slice(0, 4)) === trendYear &&
                    Number(recordDate.slice(5, 7)) === trendMonth
                );
            };

            const income = incomes
                .filter(matchesMonth)
                .reduce((total, item) => total + Number(item.amount || 0), 0);

            const expense = expenses
                .filter(matchesMonth)
                .reduce((total, item) => total + Number(item.amount || 0), 0);

            return {
                label: date.toLocaleDateString("en-IN", { month: "short" }),
                income,
                expense
            };
        });
    }, [incomes, expenses, month]);

    const trendMaximum = Math.max(
        1,
        ...monthlyTrend.flatMap((item) => [item.income, item.expense])
    );

    function formatCurrency(value) {
        return `₹${Number(value || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2
        })}`;
    }

    const monthLabel = new Date(
        selectedYear,
        selectedMonth - 1
    ).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    return (
        <div className="reports-container">
            <div className="reports-header">
                <div>
                    <h1>Reports & Analytics</h1>
                    <p>Understand your income, expenses and savings.</p>
                </div>

                <div className="reports-month-filter">
                    <label htmlFor="report-month">Select Month</label>
                    <input
                        id="report-month"
                        type="month"
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                    />
                </div>
            </div>

            {error && <p className="reports-error">{error}</p>}

            {loading ? (
                <p className="reports-loading">Loading report data...</p>
            ) : (
                <>
                    <h2 className="reports-section-title">
                        Financial Summary — {monthLabel}
                    </h2>

                    <div className="report-summary-grid">
                        <div className="report-summary-card income-card">
                            <span>Total Income</span>
                            <strong>{formatCurrency(totalIncome)}</strong>
                            <small>{monthIncomes.length} income records</small>
                        </div>

                        <div className="report-summary-card expense-card">
                            <span>Total Expenses</span>
                            <strong>{formatCurrency(totalExpenses)}</strong>
                            <small>{monthExpenses.length} expense records</small>
                        </div>

                        <div className="report-summary-card savings-card">
                            <span>Total Savings</span>
                            <strong>{formatCurrency(totalSavings)}</strong>
                            <small>{monthSavings.length} savings records</small>
                        </div>

                        <div className="report-summary-card balance-card">
                            <span>Remaining Balance</span>
                            <strong>{formatCurrency(remainingBalance)}</strong>
                            <small>Income − Expenses − Savings</small>
                        </div>
                    </div>

                    <section className="report-section">
                        <h2>Income vs Expenses</h2>
                        <p className="report-description">
                            Comparison of your income and expenses over the selected
                            month and previous five months.
                        </p>

                        <div className="trend-chart">
                            <div className="trend-legend">
                                <span><i className="legend-income" /> Income</span>
                                <span><i className="legend-expense" /> Expenses</span>
                            </div>

                            <div className="trend-bars">
                                {monthlyTrend.map((item, index) => (
                                    <div className="trend-month" key={`${item.label}-${index}`}>
                                        <div className="trend-bar-pair">
                                            <div className="trend-bar-column">
                                                <div
                                                    className="trend-bar income-bar"
                                                    style={{
                                                        height: `${(item.income / trendMaximum) * 180}px`
                                                    }}
                                                    title={`Income: ${formatCurrency(item.income)}`}
                                                />
                                            </div>

                                            <div className="trend-bar-column">
                                                <div
                                                    className="trend-bar expense-bar"
                                                    style={{
                                                        height: `${(item.expense / trendMaximum) * 180}px`
                                                    }}
                                                    title={`Expenses: ${formatCurrency(item.expense)}`}
                                                />
                                            </div>
                                        </div>

                                        <span>{item.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    <div className="reports-two-column">
                        <section className="report-section">
                            <h2>Expenses by Category</h2>

                            {categoryBreakdown.length === 0 ? (
                                <p className="report-empty">No expenses recorded for this month.</p>
                            ) : (
                                <div className="report-breakdown-list">
                                    {categoryBreakdown.map((item) => {
                                        const percentage = totalExpenses > 0
                                            ? (item.amount / totalExpenses) * 100
                                            : 0;

                                        return (
                                            <div className="breakdown-item" key={item.name}>
                                                <div className="breakdown-heading">
                                                    <strong>{item.name}</strong>
                                                    <span>{formatCurrency(item.amount)}</span>
                                                </div>

                                                <div className="breakdown-track">
                                                    <div
                                                        className="breakdown-fill expense-fill"
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>

                                                <small>{percentage.toFixed(1)}% of expenses</small>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        <section className="report-section">
                            <h2>Income by Source</h2>

                            {incomeBreakdown.length === 0 ? (
                                <p className="report-empty">No income recorded for this month.</p>
                            ) : (
                                <div className="report-breakdown-list">
                                    {incomeBreakdown.map((item) => {
                                        const percentage = totalIncome > 0
                                            ? (item.amount / totalIncome) * 100
                                            : 0;

                                        return (
                                            <div className="breakdown-item" key={item.name}>
                                                <div className="breakdown-heading">
                                                    <strong>{item.name}</strong>
                                                    <span>{formatCurrency(item.amount)}</span>
                                                </div>

                                                <div className="breakdown-track">
                                                    <div
                                                        className="breakdown-fill income-fill"
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>

                                                <small>{percentage.toFixed(1)}% of income</small>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    </div>

                    <section className="report-section">
                        <h2>Monthly Budget Overview</h2>

                        {!selectedBudget ? (
                            <p className="report-empty">
                                No monthly budget found for {monthLabel}.
                            </p>
                        ) : (
                            <>
                                <div className="budget-report-summary">
                                    <div>
                                        <span>Budget Plan</span>
                                        <strong>
                                            {String(selectedBudget.planType || "Custom")
                                                .replaceAll("-", " ")}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Total Allocated</span>
                                        <strong>{formatCurrency(totalAllocated)}</strong>
                                    </div>

                                    <div>
                                        <span>Needs / Wants / Savings</span>
                                        <strong>
                                            {selectedBudget.needsPercentage}% /{" "}
                                            {selectedBudget.wantsPercentage}% /{" "}
                                            {selectedBudget.savingsPercentage}%
                                        </strong>
                                    </div>
                                </div>

                                {budgetAllocations.length === 0 ? (
                                    <p className="report-empty">
                                        No allocations found for this budget.
                                    </p>
                                ) : (
                                    <div className="budget-report-list">
                                        {budgetAllocations.map((allocation) => {
                                            const spent = monthExpenses
                                                .filter(
                                                    (expense) =>
                                                        String(expense.allocationId) ===
                                                        String(allocation.id)
                                                )
                                                .reduce(
                                                    (total, expense) =>
                                                        total + Number(expense.amount || 0),
                                                    0
                                                );

                                            const allocated = Number(allocation.amount || 0);
                                            const percentage = allocated > 0
                                                ? (spent / allocated) * 100
                                                : 0;

                                            return (
                                                <div className="budget-report-item" key={allocation.id}>
                                                    <div className="breakdown-heading">
                                                        <strong>{allocation.category}</strong>
                                                        <span>
                                                            {formatCurrency(spent)} / {formatCurrency(allocated)}
                                                        </span>
                                                    </div>

                                                    <div className="breakdown-track">
                                                        <div
                                                            className={`breakdown-fill ${
                                                                percentage > 100
                                                                    ? "over-budget-fill"
                                                                    : "budget-fill"
                                                            }`}
                                                            style={{
                                                                width: `${Math.min(percentage, 100)}%`
                                                            }}
                                                        />
                                                    </div>

                                                    <small>
                                                        {percentage.toFixed(1)}% used
                                                        {percentage > 100 ? " — Over budget" : ""}
                                                    </small>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

export default Reports;
