import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/Budgets.css";

const templates = {
    balanced: {
        name: "A. Balanced",
        needs: 60,
        wants: 20,
        savings: 20
    },
    "savings-focused": {
        name: "B. Savings-focused",
        needs: 50,
        wants: 20,
        savings: 30
    },
    "essential-focused": {
        name: "C. Essential-focused",
        needs: 70,
        wants: 15,
        savings: 15
    }
};

function Budgets({
    monthlyBudgets,
    setMonthlyBudgets,
    allocations,
    setAllocations,
    expenses,
    setSavings,
    settlements,
    setSettlements
}) {
    const today = new Date();

    const currentMonth =
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

    const [month, setMonth] = useState(currentMonth);
    const [planType, setPlanType] = useState("balanced");

    const [needsPercentage, setNeedsPercentage] = useState("60");
    const [wantsPercentage, setWantsPercentage] = useState("20");
    const [savingsPercentage, setSavingsPercentage] = useState("20");

    const [selectedBudgetId, setSelectedBudgetId] = useState("");

    const [incomeRecords, setIncomeRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [settlementSubmitting, setSettlementSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Settlement form state
    const [settlementAction, setSettlementAction] = useState("SAVINGS");
    const [sourceAllocationId, setSourceAllocationId] = useState("");
    const [destinationAllocationId, setDestinationAllocationId] = useState("");
    const [settlementAmount, setSettlementAmount] = useState("");
    const [settlementDate, setSettlementDate] = useState(
        () => new Date().toISOString().slice(0, 10)
    );
    const [settlementDescription, setSettlementDescription] = useState("");

    const selectedMonth = Number(month.split("-")[1]);
    const selectedYear = Number(month.split("-")[0]);

    // Load monthly budgets, income records and settlement history from backend
    useEffect(() => {
        async function fetchBudgetData() {
            try {
                setLoading(true);
                setError("");

                const [
                    budgetResponse,
                    incomeResponse,
                    settlementResponse
                ] = await Promise.all([
                    api.get("/monthly-budgets"),
                    api.get("/incomes"),
                    api.get("/budget-settlements")
                ]);

                const budgets = Array.isArray(budgetResponse.data)
                    ? budgetResponse.data
                    : [];

                setMonthlyBudgets(budgets);

                setIncomeRecords(
                    Array.isArray(incomeResponse.data)
                        ? incomeResponse.data
                        : []
                );

                setSettlements(
                    Array.isArray(settlementResponse.data)
                        ? settlementResponse.data
                        : []
                );

                if (budgets.length > 0) {
                    setSelectedBudgetId(String(budgets[0].id));
                }

            } catch (err) {
                console.error("Failed to load budget data:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load budget data. Check your backend connection."
                );

            } finally {
                setLoading(false);
            }
        }

        fetchBudgetData();
    }, [setMonthlyBudgets, setSettlements]);

    // Calculate income for the selected month
    const monthlyIncome = incomeRecords
        .filter((income) => {
            if (!income.date) return false;

            const incomeDate = new Date(`${income.date}T00:00:00`);

            return (
                incomeDate.getMonth() + 1 === selectedMonth &&
                incomeDate.getFullYear() === selectedYear
            );
        })
        .reduce((total, income) => total + Number(income.amount), 0);

    // Update percentages when a template is selected
    function handleTemplateChange(value) {
        setPlanType(value);

        if (templates[value]) {
            setNeedsPercentage(String(templates[value].needs));
            setWantsPercentage(String(templates[value].wants));
            setSavingsPercentage(String(templates[value].savings));
        }
    }

    const needs = Number(needsPercentage);
    const wants = Number(wantsPercentage);
    const savingsPercent = Number(savingsPercentage);

    const percentageTotal = needs + wants + savingsPercent;

    const validPercentages =
        [needs, wants, savingsPercent].every(
            (value) => Number.isFinite(value) && value >= 0
        ) && Math.abs(percentageTotal - 100) < 0.001;

    // Calculate planned amounts
    const needsAmount = monthlyIncome * needs / 100;
    const wantsAmount = monthlyIncome * wants / 100;
    const savingsAmount = monthlyIncome * savingsPercent / 100;

    // Create monthly budget through backend
    async function handleCreateBudget(e) {
        e.preventDefault();

        if (!month) {
            alert("Please select a budget month.");
            return;
        }

        if (!validPercentages) {
            alert("Needs, Wants and Savings percentages must total 100%.");
            return;
        }

        if (monthlyIncome <= 0) {
            alert("Please record income for the selected month first.");
            return;
        }

        const duplicateBudget = monthlyBudgets.some(
            (budget) =>
                Number(budget.month) === selectedMonth &&
                Number(budget.year) === selectedYear
        );

        if (duplicateBudget) {
            alert("A budget already exists for this month.");
            return;
        }

        const newBudget = {
            month: selectedMonth,
            year: selectedYear,
            planType,
            needsPercentage: needs,
            wantsPercentage: wants,
            savingsPercentage: savingsPercent
        };

        try {
            setSubmitting(true);
            setError("");

            const response = await api.post(
                "/monthly-budgets",
                newBudget
            );

            const savedBudget = response.data;

            setMonthlyBudgets((previousBudgets) => [
                ...previousBudgets,
                savedBudget
            ]);

            // Select the actual database ID
            setSelectedBudgetId(String(savedBudget.id));

            alert("Monthly budget created successfully!");

        } catch (err) {
            console.error("Failed to create monthly budget:", err);

            const message =
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to create monthly budget.";

            setError(message);
            alert(message);

        } finally {
            setSubmitting(false);
        }
    }

    const selectedBudget =
        monthlyBudgets.find(
            (budget) => String(budget.id) === String(selectedBudgetId)
        ) || null;

    const displayedBudgets = [...monthlyBudgets].sort(
        (a, b) =>
            Number(b.year) - Number(a.year) ||
            Number(b.month) - Number(a.month)
    );

    // Allocations belonging to selected budget
    const budgetAllocations = selectedBudget
        ? allocations.filter(
            (allocation) =>
                String(allocation.monthlyBudgetId) ===
                String(selectedBudget.id)
        )
        : [];

    // Expenses for each allocation
    function getAllocationSpent(allocationId) {
        return expenses
            .filter(
                (expense) =>
                    String(expense.allocationId) === String(allocationId)
            )
            .reduce(
                (total, expense) => total + Number(expense.amount),
                0
            );
    }

    // Current budget monitoring
    const totalAllocated = budgetAllocations.reduce(
        (total, allocation) => total + Number(allocation.amount),
        0
    );

    const totalSpent = budgetAllocations.reduce(
        (total, allocation) =>
            total + getAllocationSpent(allocation.id),
        0
    );

    const remainingBudget = totalAllocated - totalSpent;

    // Settlement source
    const sourceAllocation = budgetAllocations.find(
        (allocation) =>
            String(allocation.id) === String(sourceAllocationId)
    );

    const sourceSpent = sourceAllocation
        ? getAllocationSpent(sourceAllocation.id)
        : 0;

    const sourceRemaining = sourceAllocation
        ? Number(sourceAllocation.amount) - sourceSpent
        : 0;

    // Eligible destination allocations
    const destinationAllocations = budgetAllocations.filter(
        (allocation) =>
            String(allocation.id) !== String(sourceAllocationId)
    );

    // Settlement history for selected budget
    const budgetSettlementHistory = (
        Array.isArray(settlements) ? settlements : []
    ).filter(
        (settlement) =>
            budgetAllocations.some(
                (allocation) =>
                    String(allocation.id) ===
                    String(settlement.sourceAllocationId)
            )
    );

    function resetSettlementForm() {
        setSourceAllocationId("");
        setDestinationAllocationId("");
        setSettlementAmount("");
        setSettlementDescription("");
        setSettlementAction("SAVINGS");
        setSettlementDate(new Date().toISOString().slice(0, 10));
    }

    // Save settlement through the backend API
    async function handleSettlement(e) {
        e.preventDefault();

        if (!selectedBudget) {
            alert("Please select a monthly budget.");
            return;
        }

        if (!sourceAllocation) {
            alert("Please select a source allocation.");
            return;
        }

        const amount = Number(settlementAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Enter a valid settlement amount.");
            return;
        }

        if (amount > sourceRemaining + 0.001) {
            alert(
                `Settlement exceeds the unspent amount. Available: ₹${sourceRemaining.toLocaleString("en-IN")}`
            );
            return;
        }

        let destinationAllocation = null;

        if (settlementAction === "REALLOCATE") {
            destinationAllocation = destinationAllocations.find(
                (allocation) =>
                    String(allocation.id) === String(destinationAllocationId)
            );

            if (!destinationAllocation) {
                alert("Please select a destination category.");
                return;
            }

            if (String(destinationAllocation.id) === String(sourceAllocation.id)) {
                alert("Source and destination categories must be different.");
                return;
            }
        }

        if (!settlementDate) {
            alert("Please select a settlement date.");
            return;
        }

        const settlementRequest = {
            sourceAllocationId: Number(sourceAllocation.id),
            destinationAllocationId:
                settlementAction === "REALLOCATE"
                    ? Number(destinationAllocation.id)
                    : null,
            amount,
            action: settlementAction,
            settlementDate,
            description: settlementDescription.trim()
        };

        try {
            setSettlementSubmitting(true);
            setError("");

            const response = await api.post(
                "/budget-settlements",
                settlementRequest
            );

            const savedSettlement = response.data;

            setSettlements((previousSettlements) => [
                ...(Array.isArray(previousSettlements) ? previousSettlements : []),
                savedSettlement
            ]);

            resetSettlementForm();

            // Refresh backend-managed data so displayed balances stay accurate.
            const refreshResults = await Promise.allSettled([
                api.get("/allocations"),
                api.get("/savings"),
                api.get("/budget-settlements")
            ]);

            if (refreshResults[0].status === "fulfilled") {
                setAllocations(
                    Array.isArray(refreshResults[0].value.data)
                        ? refreshResults[0].value.data
                        : []
                );
            }

            if (refreshResults[1].status === "fulfilled") {
                setSavings(
                    Array.isArray(refreshResults[1].value.data)
                        ? refreshResults[1].value.data
                        : []
                );
            }

            if (refreshResults[2].status === "fulfilled") {
                setSettlements(
                    Array.isArray(refreshResults[2].value.data)
                        ? refreshResults[2].value.data
                        : []
                );
            }

            alert("Budget settlement completed successfully!");

        } catch (err) {
            console.error("Failed to create budget settlement:", err);

            const message =
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to complete budget settlement.";

            setError(message);
            alert(message);

        } finally {
            setSettlementSubmitting(false);
        }
    }

    function formatMonth(budget) {
        return new Date(
            Number(budget.year),
            Number(budget.month) - 1
        ).toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });
    }

    return (
        <div className="budgets-container">

            <h1>Smart Budget Planner</h1>

            <p className="budget-intro">
                Plan your monthly income using flexible budget templates.
            </p>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {loading ? (
                <p>Loading budget information...</p>
            ) : (
                <>
                    {/* Monthly Budget Form */}
                    <section className="planner-section">
                        <h2>Create Monthly Budget</h2>

                        <form onSubmit={handleCreateBudget}>

                            <div className="planner-form-grid">

                                <div className="planner-field">
                                    <label htmlFor="budget-month">
                                        Select Month
                                    </label>

                                    <input
                                        id="budget-month"
                                        type="month"
                                        value={month}
                                        onChange={(e) => setMonth(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="planner-field">
                                    <label htmlFor="budget-template">
                                        Budget Template
                                    </label>

                                    <select
                                        id="budget-template"
                                        value={planType}
                                        onChange={(e) =>
                                            handleTemplateChange(e.target.value)
                                        }
                                    >
                                        <option value="balanced">
                                            A. Balanced (60/20/20)
                                        </option>

                                        <option value="savings-focused">
                                            B. Savings-focused (50/20/30)
                                        </option>

                                        <option value="essential-focused">
                                            C. Essential-focused (70/15/15)
                                        </option>

                                        <option value="custom">
                                            D. Custom
                                        </option>
                                    </select>
                                </div>

                            </div>

                            <div className="template-description">
                                {planType === "balanced" &&
                                    "A balanced approach for essential needs, lifestyle spending and savings."}

                                {planType === "savings-focused" &&
                                    "Prioritizes savings while maintaining essential and lifestyle spending."}

                                {planType === "essential-focused" &&
                                    "Prioritizes essential expenses such as groceries, rent and bills."}

                                {planType === "custom" &&
                                    "Set your own percentages. All three percentages must total 100%."}
                            </div>

                            <h3 className="percentage-heading">
                                Budget Distribution
                            </h3>

                            <div className="percentage-grid">

                                <div className="planner-field">
                                    <label htmlFor="needs-percentage">
                                        Needs (%)
                                    </label>

                                    <input
                                        id="needs-percentage"
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={needsPercentage}
                                        onChange={(e) => {
                                            setPlanType("custom");
                                            setNeedsPercentage(e.target.value);
                                        }}
                                        required
                                    />
                                </div>

                                <div className="planner-field">
                                    <label htmlFor="wants-percentage">
                                        Wants (%)
                                    </label>

                                    <input
                                        id="wants-percentage"
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={wantsPercentage}
                                        onChange={(e) => {
                                            setPlanType("custom");
                                            setWantsPercentage(e.target.value);
                                        }}
                                        required
                                    />
                                </div>

                                <div className="planner-field">
                                    <label htmlFor="savings-percentage">
                                        Savings (%)
                                    </label>

                                    <input
                                        id="savings-percentage"
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        value={savingsPercentage}
                                        onChange={(e) => {
                                            setPlanType("custom");
                                            setSavingsPercentage(e.target.value);
                                        }}
                                        required
                                    />
                                </div>

                            </div>

                            <p className={
                                validPercentages
                                    ? "percentage-total valid"
                                    : "percentage-total invalid"
                            }>
                                Total: {Number.isFinite(percentageTotal)
                                    ? percentageTotal.toFixed(2)
                                    : "Invalid"}%
                                {validPercentages ? " ✓" : " — Must equal 100%"}
                            </p>

                            <div className="planner-income">
                                <h3>Income Preview</h3>

                                <p className="planner-income-amount">
                                    ₹{monthlyIncome.toLocaleString("en-IN", {
                                        maximumFractionDigits: 2
                                    })}
                                </p>

                                <p>
                                    Income recorded for{" "}
                                    {new Date(
                                        selectedYear,
                                        selectedMonth - 1
                                    ).toLocaleDateString("en-IN", {
                                        month: "long",
                                        year: "numeric"
                                    })}
                                </p>
                            </div>

                            <div className="distribution-preview">

                                <div>
                                    <span>Needs</span>
                                    <strong>
                                        ₹{needsAmount.toLocaleString("en-IN", {
                                            maximumFractionDigits: 2
                                        })}
                                    </strong>
                                </div>

                                <div>
                                    <span>Wants</span>
                                    <strong>
                                        ₹{wantsAmount.toLocaleString("en-IN", {
                                            maximumFractionDigits: 2
                                        })}
                                    </strong>
                                </div>

                                <div>
                                    <span>Savings target</span>
                                    <strong>
                                        ₹{savingsAmount.toLocaleString("en-IN", {
                                            maximumFractionDigits: 2
                                        })}
                                    </strong>
                                </div>

                            </div>

                            <button
                                type="submit"
                                className="create-budget-button"
                                disabled={!validPercentages || submitting}
                            >
                                {submitting ? "Saving Budget..." : "Create Monthly Budget"}
                            </button>

                        </form>
                    </section>

                    {/* Created Budgets */}
                    <section className="created-budgets">

                        <h2>Your Monthly Budgets</h2>

                        {displayedBudgets.length === 0 ? (
                            <p>No monthly budgets created yet.</p>
                        ) : (
                            displayedBudgets.map((budget) => (
                                <div
                                    className="created-budget-item"
                                    key={budget.id}
                                >

                                    <div>
                                        <h3>{formatMonth(budget)}</h3>

                                        <p>
                                            {String(budget.planType).replaceAll("-", " ")}
                                        </p>

                                        <p>
                                            Needs: {budget.needsPercentage}% |
                                            Wants: {budget.wantsPercentage}% |
                                            Savings: {budget.savingsPercentage}%
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedBudgetId(String(budget.id))
                                        }
                                    >
                                        View Plan
                                    </button>

                                </div>
                            ))
                        )}

                        {selectedBudget && (
                            <div className="selected-budget-details">

                                <h3>Selected Budget Plan</h3>

                                <p>{formatMonth(selectedBudget)}</p>

                                <p>Needs: {selectedBudget.needsPercentage}%</p>
                                <p>Wants: {selectedBudget.wantsPercentage}%</p>
                                <p>Savings: {selectedBudget.savingsPercentage}%</p>

                            </div>
                        )}

                    </section>

                    {/* Budget Monitoring */}
                    <section className="category-budgets">

                        <h2>Current Allocation Monitoring</h2>

                        {!selectedBudget ? (
                            <p>Select a monthly budget to view its allocations.</p>
                        ) : (
                            <>
                                <h3>{formatMonth(selectedBudget)}</h3>

                                <div className="budget-summary">

                                    <div className="budget-card">
                                        <h3>Total Allocated</h3>
                                        <p>
                                            ₹{totalAllocated.toLocaleString("en-IN")}
                                        </p>
                                    </div>

                                    <div className="budget-card">
                                        <h3>Total Spent</h3>
                                        <p>
                                            ₹{totalSpent.toLocaleString("en-IN")}
                                        </p>
                                    </div>

                                    <div className="budget-card">
                                        <h3>Remaining Budget</h3>
                                        <p>
                                            ₹{remainingBudget.toLocaleString("en-IN")}
                                        </p>
                                    </div>

                                </div>

                                {budgetAllocations.length === 0 ? (
                                    <p>No allocations created for this budget yet.</p>
                                ) : (
                                    budgetAllocations.map((allocation) => {
                                        const spent = getAllocationSpent(allocation.id);
                                        const remaining =
                                            Number(allocation.amount) - spent;

                                        const percentage =
                                            Number(allocation.amount) > 0
                                                ? Math.min(
                                                    (spent / Number(allocation.amount)) * 100,
                                                    100
                                                )
                                                : 0;

                                        return (
                                            <div
                                                className="budget-items"
                                                key={allocation.id}
                                            >

                                                <h3>{allocation.category}</h3>

                                                <p>
                                                    Allocated: ₹
                                                    {Number(allocation.amount).toLocaleString("en-IN")}
                                                </p>

                                                <p>
                                                    Spent: ₹
                                                    {spent.toLocaleString("en-IN")}
                                                </p>

                                                <p>
                                                    Unspent: ₹
                                                    {remaining.toLocaleString("en-IN")}
                                                </p>

                                                <div className="progress-bar">
                                                    <div
                                                        className={`progress-fill ${
                                                            percentage >= 100
                                                                ? "exceeded"
                                                                : percentage >= 80
                                                                    ? "warning"
                                                                    : "normal"
                                                        }`}
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>

                                            </div>
                                        );
                                    })
                                )}
                            </>
                        )}

                    </section>

                    {/* Month-end Settlement */}
                    <section className="settlement-section">

                        <h2>Month-end Budget Settlement</h2>

                        <p className="settlement-intro">
                            Decide what to do with the unspent amount in your
                            monthly budget allocations.
                        </p>

                        {!selectedBudget ? (
                            <p>Select a monthly budget before settling unused amounts.</p>
                        ) : budgetAllocations.length === 0 ? (
                            <p>Add budget allocations before creating a settlement.</p>
                        ) : (
                            <>
                                <div className="settlement-balance-list">

                                    {budgetAllocations.map((allocation) => {
                                        const spent = getAllocationSpent(allocation.id);
                                        const remaining =
                                            Number(allocation.amount) - spent;

                                        return (
                                            <div
                                                className="settlement-balance-item"
                                                key={allocation.id}
                                            >
                                                <div>
                                                    <h3>{allocation.category}</h3>
                                                    <p>
                                                        Allocated: ₹
                                                        {Number(allocation.amount).toLocaleString("en-IN")}
                                                    </p>
                                                    <p>
                                                        Spent: ₹
                                                        {spent.toLocaleString("en-IN")}
                                                    </p>
                                                </div>

                                                <strong>
                                                    Unspent: ₹
                                                    {remaining.toLocaleString("en-IN")}
                                                </strong>
                                            </div>
                                        );
                                    })}

                                </div>

                                <form
                                    className="settlement-form"
                                    onSubmit={handleSettlement}
                                >

                                    <h3>Create Settlement</h3>

                                    <div className="planner-field">
                                        <label htmlFor="settlement-source">
                                            Source Category
                                        </label>

                                        <select
                                            id="settlement-source"
                                            value={sourceAllocationId}
                                            onChange={(e) =>
                                                setSourceAllocationId(e.target.value)
                                            }
                                            required
                                        >
                                            <option value="">Select source category</option>

                                            {budgetAllocations.map((allocation) => (
                                                <option
                                                    key={allocation.id}
                                                    value={allocation.id}
                                                >
                                                    {allocation.category} — Unspent ₹
                                                    {(
                                                        Number(allocation.amount) -
                                                        getAllocationSpent(allocation.id)
                                                    ).toLocaleString("en-IN")}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {sourceAllocation && (
                                        <p className="settlement-available">
                                            Available unspent amount: ₹
                                            {sourceRemaining.toLocaleString("en-IN")}
                                        </p>
                                    )}

                                    <div className="planner-field">
                                        <label htmlFor="settlement-action">
                                            Settlement Action
                                        </label>

                                        <select
                                            id="settlement-action"
                                            value={settlementAction}
                                            onChange={(e) => {
                                                setSettlementAction(e.target.value);
                                                setDestinationAllocationId("");
                                            }}
                                        >
                                            <option value="SAVINGS">
                                                Transfer to Savings
                                            </option>

                                            <option value="REALLOCATE">
                                                Reallocate to another category
                                            </option>

                                            <option value="LEAVE_UNALLOCATED">
                                                Leave Unallocated
                                            </option>
                                        </select>
                                    </div>

                                    {settlementAction === "REALLOCATE" && (
                                        <div className="planner-field">
                                            <label htmlFor="settlement-destination">
                                                Destination Category
                                            </label>

                                            <select
                                                id="settlement-destination"
                                                value={destinationAllocationId}
                                                onChange={(e) =>
                                                    setDestinationAllocationId(e.target.value)
                                                }
                                                required
                                            >
                                                <option value="">
                                                    Select destination category
                                                </option>

                                                {destinationAllocations.map((allocation) => (
                                                    <option
                                                        key={allocation.id}
                                                        value={allocation.id}
                                                    >
                                                        {allocation.category}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    <div className="planner-form-grid">

                                        <div className="planner-field">
                                            <label htmlFor="settlement-amount">
                                                Settlement Amount
                                            </label>

                                            <input
                                                id="settlement-amount"
                                                type="number"
                                                min="0.01"
                                                step="0.01"
                                                max={Math.max(0, sourceRemaining)}
                                                value={settlementAmount}
                                                onChange={(e) =>
                                                    setSettlementAmount(e.target.value)
                                                }
                                                required
                                            />
                                        </div>

                                        <div className="planner-field">
                                            <label htmlFor="settlement-date">
                                                Settlement Date
                                            </label>

                                            <input
                                                id="settlement-date"
                                                type="date"
                                                value={settlementDate}
                                                onChange={(e) =>
                                                    setSettlementDate(e.target.value)
                                                }
                                                required
                                            />
                                        </div>

                                    </div>

                                    <div className="planner-field">
                                        <label htmlFor="settlement-description">
                                            Description
                                        </label>

                                        <input
                                            id="settlement-description"
                                            type="text"
                                            placeholder="Optional settlement note"
                                            value={settlementDescription}
                                            onChange={(e) =>
                                                setSettlementDescription(e.target.value)
                                            }
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="settlement-button"
                                        disabled={
                                            !sourceAllocation ||
                                            sourceRemaining <= 0 ||
                                            settlementSubmitting
                                        }
                                    >
                                        {settlementSubmitting
                                            ? "Saving Settlement..."
                                            : "Confirm Settlement"}
                                    </button>

                                </form>
                            </>
                        )}

                    </section>

                    {/* Settlement History */}
                    <section className="settlement-history-section">

                        <h2>Settlement History</h2>

                        {budgetSettlementHistory.length === 0 ? (
                            <p>No settlements recorded for this monthly budget.</p>
                        ) : (
                            <div className="settlement-history-list">

                                {budgetSettlementHistory
                                    .slice()
                                    .sort(
                                        (a, b) =>
                                            new Date(b.settlementDate) -
                                            new Date(a.settlementDate)
                                    )
                                    .map((settlement) => (
                                        <div
                                            className="settlement-history-item"
                                            key={settlement.id}
                                        >

                                            <div>
                                                <h3>{settlement.sourceCategory}</h3>

                                                <p>
                                                    {settlement.action === "SAVINGS"
                                                        ? "Transferred to Savings"
                                                        : settlement.action === "REALLOCATE"
                                                            ? `Reallocated to ${settlement.destinationCategory}`
                                                            : "Left Unallocated"}
                                                </p>

                                                <p>
                                                    Date: {settlement.settlementDate}
                                                </p>

                                                {settlement.description && (
                                                    <p>{settlement.description}</p>
                                                )}
                                            </div>

                                            <strong>
                                                ₹{Number(
                                                    settlement.amount
                                                ).toLocaleString("en-IN")}
                                            </strong>

                                        </div>
                                    ))}

                            </div>
                        )}

                    </section>
                </>
            )}

        </div>
    );
}

export default Budgets;