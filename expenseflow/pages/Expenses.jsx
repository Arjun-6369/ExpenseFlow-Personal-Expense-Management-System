
import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/Expenses.css";

function Expense({ incomes, allocations, expenses, setExpenses }) {

    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [allocationId, setAllocationId] = useState("");
    const [date, setDate] = useState("");
    const [description, setDescription] = useState("");
    const [editId, setEditId] = useState(null);
    const [expandedCategory, setExpandedCategory] = useState(null);

    const [incomeRecords, setIncomeRecords] = useState(incomes || []);
    const [allocationRecords, setAllocationRecords] = useState(allocations || []);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Load expenses, allocations and income from backend
    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setError("");

                const [expenseResponse, allocationResponse, incomeResponse] =
                    await Promise.all([
                        api.get("/expenses"),
                        api.get("/allocations"),
                        api.get("/incomes")
                    ]);

                setExpenses(expenseResponse.data);
                setAllocationRecords(allocationResponse.data);
                setIncomeRecords(incomeResponse.data);

            } catch (error) {
                console.error("Failed to load expense data:", error);

                setError(
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "Unable to load expense data. Check your backend connection."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [setExpenses]);

    // Calculate total income
    const totalIncome = incomeRecords.reduce(
        (total, income) => total + Number(income.amount),
        0
    );

    // Calculate total allocated amount
    const totalAllocated = allocationRecords.reduce(
        (total, allocation) => total + Number(allocation.amount),
        0
    );

    // Calculate total expenses
    const totalExpenses = expenses.reduce(
        (total, expense) => total + Number(expense.amount),
        0
    );

    // Calculate available balance
    const availableBalance = totalIncome - totalExpenses;

    // Find selected allocation
    const selectedAllocation = allocationRecords.find(
        (allocation) =>
            String(allocation.id) === String(allocationId)
    );

    // Calculate spending against a specific allocation
    function getAllocationSpent(id, excludeExpenseId = null) {
        return expenses
            .filter(
                (expense) =>
                    String(expense.allocationId) === String(id) &&
                    expense.id !== excludeExpenseId
            )
            .reduce(
                (total, expense) => total + Number(expense.amount),
                0
            );
    }

    // Group expenses by allocation
    const categorySummary = expenses.reduce((result, expense) => {

        const groupKey = expense.allocationId
            ? String(expense.allocationId)
            : `legacy-${expense.category}`;

        if (!result[groupKey]) {
            result[groupKey] = {
                category: expense.category,
                allocationId: expense.allocationId,
                records: []
            };
        }

        result[groupKey].records.push(expense);

        return result;

    }, {});

    // Reset form
    function resetForm() {
        setTitle("");
        setAmount("");
        setAllocationId("");
        setDate("");
        setDescription("");
        setEditId(null);
    }

    // Add or update expense
    async function handleSubmit(e) {
        e.preventDefault();

        if (!title.trim()) {
            alert("Enter an expense title.");
            return;
        }

        if (!selectedAllocation) {
            alert("Please select a valid budget allocation.");
            return;
        }

        const newAmount = Number(amount);

        if (!Number.isFinite(newAmount) || newAmount <= 0) {
            alert("Enter a valid expense amount.");
            return;
        }

        if (!date) {
            alert("Please select the expense date.");
            return;
        }

        const currentExpense = expenses.find(
            (expense) => expense.id === editId
        );

        // Calculate remaining amount for selected allocation
        const spent = getAllocationSpent(
            selectedAllocation.id,
            currentExpense &&
            String(currentExpense.allocationId) === String(selectedAllocation.id)
                ? editId
                : null
        );

        const remaining = Number(selectedAllocation.amount) - spent;

        if (newAmount > remaining) {
            alert(
                `Expense exceeds the available allocation balance. Remaining: ₹${remaining.toLocaleString("en-IN")}`
            );
            return;
        }

        const expenseData = {
            title: title.trim(),
            amount: newAmount,
            category: selectedAllocation.category,
            allocationId: selectedAllocation.id,
            date,
            description: description.trim()
        };

        try {
            setSubmitting(true);
            setError("");

            if (editId !== null) {

                const response = await api.put(
                    `/expenses/${editId}`,
                    expenseData
                );

                setExpenses((previousExpenses) =>
                    previousExpenses.map((expense) =>
                        expense.id === editId ? response.data : expense
                    )
                );

            } else {

                const response = await api.post(
                    "/expenses",
                    expenseData
                );

                setExpenses((previousExpenses) => [
                    ...previousExpenses,
                    response.data
                ]);
            }

            resetForm();

        } catch (error) {
            console.error("Failed to save expense:", error);

            setError(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to save expense. Please try again."
            );

        } finally {
            setSubmitting(false);
        }
    }

    // Edit expense
    function handleEdit(expense) {
        setEditId(expense.id);
        setTitle(expense.title);
        setAmount(String(expense.amount));
        setAllocationId(String(expense.allocationId ?? ""));
        setDate(expense.date);
        setDescription(expense.description || "");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Delete expense
    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this expense?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await api.delete(`/expenses/${id}`);

            setExpenses((previousExpenses) =>
                previousExpenses.filter(
                    (expense) => expense.id !== id
                )
            );

            if (editId === id) {
                resetForm();
            }

        } catch (error) {
            console.error("Failed to delete expense:", error);

            setError(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to delete expense. Please try again."
            );
        }
    }

    if (loading) {
        return (
            <div className="expense-container">
                <h2>Loading expenses...</h2>
            </div>
        );
    }

    return (
        <div className="expense-container">

            <h2>Expense Management</h2>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {/* Summary Cards */}
            <div className="expense-summary">

                <div>
                    <h3>Total Income</h3>
                    <p>₹{totalIncome.toLocaleString("en-IN")}</p>
                </div>

                <div>
                    <h3>Total Allocated</h3>
                    <p>₹{totalAllocated.toLocaleString("en-IN")}</p>
                </div>

                <div>
                    <h3>Total Expenses</h3>
                    <p>₹{totalExpenses.toLocaleString("en-IN")}</p>
                </div>

                <div>
                    <h3>Available Balance</h3>
                    <p>₹{availableBalance.toLocaleString("en-IN")}</p>
                </div>

            </div>

            {/* Allocation Budget Status */}
            <div className="expense-category-summary">

                <h2>Allocation Budget Status</h2>

                {allocationRecords.length === 0 ? (

                    <p>No allocations available. Add allocations first.</p>

                ) : (

                    allocationRecords.map((allocation) => {

                        const spent = getAllocationSpent(allocation.id);

                        const remaining =
                            Number(allocation.amount) - spent;

                        return (
                            <div
                                className="expense-category-item"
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
                                    Remaining: ₹
                                    {remaining.toLocaleString("en-IN")}
                                </p>

                            </div>
                        );
                    })
                )}

            </div>

            {/* Expense Form */}
            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <input
                    type="number"
                    placeholder="Amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="0.01"
                    step="0.01"
                    required
                />

                <select
                    value={allocationId}
                    onChange={(e) => setAllocationId(e.target.value)}
                    required
                >

                    <option value="">Select Budget Allocation</option>

                    {allocationRecords.map((allocation) => (
                        <option
                            key={allocation.id}
                            value={allocation.id}
                        >
                            {allocation.category} - ₹
                            {Number(allocation.amount).toLocaleString("en-IN")}
                        </option>
                    ))}

                </select>

                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                />

                <input
                    type="text"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <button type="submit" disabled={submitting}>
                    {submitting
                        ? "Saving..."
                        : editId !== null
                            ? "Update Expense"
                            : "Add Expense"}
                </button>

                {editId !== null && (
                    <button
                        type="button"
                        onClick={resetForm}
                    >
                        Cancel Edit
                    </button>
                )}

            </form>

            {/* Expense List */}
            <div className="your-expenses">

                <h2>Your Expenses</h2>

                {Object.keys(categorySummary).length === 0 ? (

                    <p>No expenses added yet.</p>

                ) : (

                    Object.entries(categorySummary).map(
                        ([groupKey, group]) => {

                            const records = group.records;

                            const categoryTotal = records.reduce(
                                (total, expense) =>
                                    total + Number(expense.amount),
                                0
                            );

                            const isExpanded =
                                expandedCategory === groupKey;

                            return (
                                <div
                                    className="expense-category-group"
                                    key={groupKey}
                                >

                                    <div
                                        className="expense-group-header"
                                        onClick={() =>
                                            setExpandedCategory(
                                                isExpanded ? null : groupKey
                                            )
                                        }
                                    >

                                        <div>
                                            <h3>{group.category}</h3>
                                            <p>
                                                {records.length} transactions
                                            </p>
                                        </div>

                                        <div>
                                            <strong>
                                                ₹{categoryTotal.toLocaleString("en-IN")}
                                            </strong>

                                            <span>
                                                {isExpanded ? " ▲" : " ▼"}
                                            </span>
                                        </div>

                                    </div>

                                    {isExpanded && (

                                        <div className="expense-group-details">

                                            {records
                                                .slice()
                                                .sort(
                                                    (a, b) =>
                                                        new Date(b.date) -
                                                        new Date(a.date)
                                                )
                                                .map((expense) => (

                                                    <div
                                                        className="expense-item"
                                                        key={expense.id}
                                                    >

                                                        <h3>{expense.title}</h3>

                                                        <p>
                                                            Amount: ₹
                                                            {Number(expense.amount).toLocaleString("en-IN")}
                                                        </p>

                                                        <p>
                                                            Date: {expense.date}
                                                        </p>

                                                        <p>
                                                            Description: {expense.description}</p>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleEdit(expense)
                                                            }
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDelete(expense.id)
                                                            }
                                                        >
                                                            Delete
                                                        </button>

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
    );
}

export default Expense;
