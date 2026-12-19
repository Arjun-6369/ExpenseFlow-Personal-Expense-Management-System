
import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/Dashboard.css";

function Dashboard({
    incomes,
    expenses,
    savings,
    allocations,
    monthlyBudgets
}) {
    const [expandedCategory, setExpandedCategory] = useState(null);

    const [dashboardData, setDashboardData] = useState({
        incomes: incomes || [],
        expenses: expenses || [],
        savings: savings || [],
        allocations: allocations || [],
        monthlyBudgets: monthlyBudgets || []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch latest dashboard data from backend
    useEffect(() => {
        async function fetchDashboardData() {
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

                setDashboardData({
                    incomes: incomeResponse.data,
                    expenses: expenseResponse.data,
                    savings: savingResponse.data,
                    allocations: allocationResponse.data,
                    monthlyBudgets: budgetResponse.data
                });

            } catch (error) {
                console.error("Failed to load dashboard data:", error);

                setError(
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "Unable to load dashboard data. Check your backend connection."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchDashboardData();
    }, []);

    // Keep the current month stable during rendering
    const [currentDate] = useState(() => new Date());

    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const monthName = currentDate.toLocaleString("en-IN", {
        month: "long",
        year: "numeric"
    });

    const {
        incomes: incomeRecords,
        expenses: expenseRecords,
        savings: savingRecords,
        allocations: allocationRecords,
        monthlyBudgets: budgetRecords
    } = dashboardData;

    function isCurrentMonth(date) {
        if (!date) return false;

        const parts = date.split("-");

        return (
            Number(parts[1]) === currentMonth &&
            Number(parts[0]) === currentYear
        );
    }

    function formatCurrency(amount) {
        return Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        });
    }

    if (loading) {
        return (
            <div className="dashboard-container">
                <div className="dashboard-content">
                    <h1>Loading Dashboard...</h1>
                </div>
            </div>
        );
    }

    // Current month's transactions
    const monthlyIncomes = incomeRecords.filter(
        (income) => isCurrentMonth(income.date)
    );

    const monthlyExpenses = expenseRecords.filter(
        (expense) => isCurrentMonth(expense.date)
    );

    const monthlySavings = savingRecords.filter(
        (saving) =>
            isCurrentMonth(saving.date || saving.settlementDate)
    );

    // Financial totals
    const totalIncome = monthlyIncomes.reduce(
        (total, income) => total + Number(income.amount || 0),
        0
    );

    const totalExpenses = monthlyExpenses.reduce(
        (total, expense) => total + Number(expense.amount || 0),
        0
    );

    const totalSaved = monthlySavings.reduce(
        (total, saving) => total + Number(saving.amount || 0),
        0
    );

    // Find current month's budget
    const currentBudget = budgetRecords.find(
        (budget) =>
            Number(budget.month) === currentMonth &&
            Number(budget.year) === currentYear
    );

    // Get allocations belonging to current month's budget
    const monthlyAllocations = currentBudget
        ? allocationRecords.filter(
            (allocation) =>
                String(allocation.monthlyBudgetId) ===
                String(currentBudget.id)
        )
        : [];

    const totalAllocated = monthlyAllocations.reduce(
        (total, allocation) =>
            total + Number(allocation.amount || 0),
        0
    );

    const availableBalance = totalIncome - totalExpenses - totalSaved;

    const budgetUtilization = totalAllocated > 0
        ? (totalExpenses / totalAllocated) * 100
        : 0;

    // Calculate spending against each allocation
    const allocationSummary = monthlyAllocations.map((allocation) => {
        const spent = monthlyExpenses
            .filter(
                (expense) =>
                    String(expense.allocationId) === String(allocation.id)
            )
            .reduce(
                (total, expense) =>
                    total + Number(expense.amount || 0),
                0
            );

        const allocated = Number(allocation.amount || 0);

        return {
            ...allocation,
            spent,
            remaining: allocated - spent,
            utilization: allocated > 0
                ? (spent / allocated) * 100
                : 0
        };
    });

    // Group current month's expenses by category
    const categorySummary = monthlyExpenses.reduce(
        (result, expense) => {
            const category = expense.category || "Other";

            if (!result[category]) {
                result[category] = [];
            }

            result[category].push(expense);

            return result;
        },
        {}
    );

    return (
        <div className="dashboard-container">

            <div className="dashboard-content">

                <h1>Dashboard</h1>

                <p className="dashboard-month">
                    Financial overview for {monthName}
                </p>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {/* Financial Summary */}
                <div className="summary-cards">

                    <div className="summary-card">
                        <h3>Monthly Income</h3>
                        <p>{formatCurrency(totalIncome)}</p>
                    </div>

                    <div className="summary-card">
                        <h3>Total Allocated</h3>
                        <p>{formatCurrency(totalAllocated)}</p>
                    </div>

                    <div className="summary-card">
                        <h3>Monthly Expenses</h3>
                        <p>{formatCurrency(totalExpenses)}</p>
                    </div>

                    <div className="summary-card">
                        <h3>Monthly Savings</h3>
                        <p>{formatCurrency(totalSaved)}</p>
                    </div>

                    <div className="summary-card">
                        <h3>Available Balance</h3>
                        <p>{formatCurrency(availableBalance)}</p>
                    </div>

                </div>

                {/* Budget Utilization */}
                <div className="dashboard-section">

                    <h2>Budget Utilization</h2>

                    {currentBudget ? (

                        <>
                            <div className="utilization-info">
                                <div>
                                    <span>Allocated</span>
                                    <strong>
                                        {formatCurrency(totalAllocated)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Spent</span>
                                    <strong>
                                        {formatCurrency(totalExpenses)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Utilization</span>
                                    <strong>
                                        {budgetUtilization.toFixed(1)}%
                                    </strong>
                                </div>
                            </div>

                            <div className="dashboard-progress-bar">
                                <div
                                    className="dashboard-progress-fill"
                                    style={{
                                        width: `${Math.min(
                                            budgetUtilization,
                                            100
                                        )}%`
                                    }}
                                ></div>
                            </div>

                            {budgetUtilization > 100 && (
                                <p className="dashboard-warning">
                                    Spending has exceeded the total allocation.
                                </p>
                            )}

                            <h3 className="allocation-heading">
                                Category Allocation Details
                            </h3>

                            {allocationSummary.length === 0 ? (

                                <p className="dashboard-empty">
                                    No allocations created for this budget yet.
                                </p>

                            ) : (

                                allocationSummary.map((allocation) => (

                                    <div
                                        className="dashboard-allocation-item"
                                        key={allocation.id}
                                    >
                                        <div className="allocation-item-heading">
                                            <strong>
                                                {allocation.category}
                                            </strong>

                                            <span>
                                                {allocation.utilization.toFixed(1)}%
                                            </span>
                                        </div>

                                        <div className="allocation-amounts">
                                            <span>
                                                Spent: {formatCurrency(allocation.spent)}
                                            </span>

                                            <span>
                                                Remaining: {formatCurrency(allocation.remaining)}
                                            </span>

                                            <span>
                                                Allocated: {formatCurrency(allocation.amount)}
                                            </span>
                                        </div>

                                        <div className="dashboard-progress-bar">
                                            <div
                                                className="dashboard-progress-fill"
                                                style={{
                                                    width: `${Math.min(
                                                        Math.max(allocation.utilization, 0),
                                                        100
                                                    )}%`
                                                }}
                                            ></div>
                                        </div>
                                    </div>

                                ))
                            )}
                        </>

                    ) : (

                        <p className="dashboard-empty">
                            No budget plan found for {monthName}.
                            Create a monthly budget to view utilization.
                        </p>

                    )}

                </div>

                {/* Expense Summary */}
                <div className="recent-transactions">

                    <h2>Monthly Expense Summary</h2>

                    {Object.keys(categorySummary).length === 0 ? (

                        <p className="dashboard-empty">
                            No expenses recorded for this month.
                        </p>

                    ) : (

                        Object.entries(categorySummary).map(
                            ([category, records]) => {

                                const categoryTotal = records.reduce(
                                    (total, expense) =>
                                        total + Number(expense.amount || 0),
                                    0
                                );

                                const isExpanded =
                                    expandedCategory === category;

                                return (
                                    <div
                                        className="transaction-category"
                                        key={category}
                                    >

                                        <div
                                            className="transaction-summary"
                                            onClick={() =>
                                                setExpandedCategory(
                                                    isExpanded ? null : category
                                                )
                                            }
                                        >
                                            <div>
                                                <h3>{category}</h3>
                                                <p>
                                                    {records.length} transactions
                                                </p>
                                            </div>

                                            <div>
                                                <strong>
                                                    {formatCurrency(categoryTotal)}
                                                </strong>

                                                <span>
                                                    {isExpanded ? " ▲" : " ▼"}
                                                </span>
                                            </div>

                                        </div>

                                        {isExpanded && (

                                            <div className="transaction-details">

                                                {records
                                                    .slice()
                                                    .sort((a, b) =>
                                                        (b.date || "").localeCompare(
                                                            a.date || ""
                                                        )
                                                    )
                                                    .map((expense) => (

                                                        <div
                                                            className="transaction-item"
                                                            key={expense.id}
                                                        >
                                                            <div>
                                                                <strong>
                                                                    {expense.title}
                                                                </strong>

                                                                <p>
                                                                    {expense.date}
                                                                </p>
                                                            </div>

                                                            <strong>
                                                                {formatCurrency(expense.amount)}
                                                            </strong>
                                                        </div>

                                                    ))}

                                            </div>

                                        )}

                                    </div>
                                );
                            }
                        )

                    )}

                </div>

            </div>

        </div>
    );
}

export default Dashboard;
