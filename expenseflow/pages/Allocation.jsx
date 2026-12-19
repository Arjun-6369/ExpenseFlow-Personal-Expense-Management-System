
import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/Allocation.css";

function Allocation({
    incomes,
    allocations,
    setAllocations,
    monthlyBudgets = [],
    setMonthlyBudgets
}) {
    const [incomeRecords, setIncomeRecords] = useState(incomes || []);

    const [category, setCategory] = useState("");
    const [amount, setAmount] = useState("");
    const [editId, setEditId] = useState(null);

    const [selectedBudgetId, setSelectedBudgetId] = useState(
        String(monthlyBudgets[0]?.id ?? "")
    );

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Fetch required data from backend
    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setError("");

                const [incomeResponse, allocationResponse, budgetResponse] =
                    await Promise.all([
                        api.get("/incomes"),
                        api.get("/allocations"),
                        api.get("/monthly-budgets")
                    ]);

                setIncomeRecords(incomeResponse.data);
                setAllocations(allocationResponse.data);

                if (setMonthlyBudgets) {
                    setMonthlyBudgets(budgetResponse.data);
                }

                if (budgetResponse.data.length > 0) {
                    setSelectedBudgetId((currentId) => {
                        const exists = budgetResponse.data.some(
                            (budget) => String(budget.id) === String(currentId)
                        );

                        return exists
                            ? currentId
                            : String(budgetResponse.data[0].id);
                    });
                }
            } catch (err) {
                console.error("Failed to load allocation data:", err);
                setError(
                    err.response?.data?.message ||
                    err.response?.data?.detail ||
                    "Unable to load allocation data. Check your backend connection."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [setAllocations, setMonthlyBudgets]);

    // Find selected monthly budget
    const selectedBudget =
        monthlyBudgets.find(
            (budget) => String(budget.id) === String(selectedBudgetId)
        ) || monthlyBudgets[0] || null;

    // Calculate income for selected budget month
    const monthlyIncome = selectedBudget
        ? incomeRecords
            .filter((income) => {
                if (!income.date) return false;

                const incomeDate = new Date(`${income.date}T00:00:00`);

                return (
                    incomeDate.getMonth() + 1 === Number(selectedBudget.month) &&
                    incomeDate.getFullYear() === Number(selectedBudget.year)
                );
            })
            .reduce(
                (total, income) => total + Number(income.amount),
                0
            )
        : 0;

    // Calculate savings reserve
    const savingsReserve = selectedBudget
        ? monthlyIncome *
          Number(selectedBudget.savingsPercentage) / 100
        : 0;

    // Maximum amount available for category allocations
    const allocationLimit = monthlyIncome - savingsReserve;

    // Show only allocations belonging to selected budget
    const budgetAllocations = allocations.filter(
        (allocation) =>
            String(allocation.monthlyBudgetId) ===
            String(selectedBudget?.id)
    );

    const totalAllocated = budgetAllocations.reduce(
        (total, allocation) => total + Number(allocation.amount),
        0
    );

    const unallocated = allocationLimit - totalAllocated;

    // Reset form
    function resetForm() {
        setCategory("");
        setAmount("");
        setEditId(null);
    }

    // Add or update allocation
    async function handleSubmit(e) {
        e.preventDefault();

        if (!selectedBudget) {
            alert("Please create and select a monthly budget first.");
            return;
        }

        if (!category.trim()) {
            alert("Enter a valid category name.");
            return;
        }

        const newAmount = Number(amount);

        if (!Number.isFinite(newAmount) || newAmount <= 0) {
            alert("Enter a valid allocation amount.");
            return;
        }

        const currentAllocation = budgetAllocations.find(
            (allocation) => String(allocation.id) === String(editId)
        );

        const availableBalance =
            unallocated +
            (currentAllocation ? Number(currentAllocation.amount) : 0);

        if (newAmount > availableBalance) {
            alert(
                `Allocation exceeds available balance. Maximum available: ₹${availableBalance.toLocaleString("en-IN")}`
            );
            return;
        }

        const allocationData = {
            category: category.trim(),
            amount: newAmount,
            monthlyBudgetId: selectedBudget.id
        };

        try {
            setSubmitting(true);
            setError("");

            if (editId !== null) {
                const response = await api.put(
                    `/allocations/${editId}`,
                    allocationData
                );

                setAllocations((previousAllocations) =>
                    previousAllocations.map((allocation) =>
                        String(allocation.id) === String(editId)
                            ? response.data
                            : allocation
                    )
                );
            } else {
                const response = await api.post(
                    "/allocations",
                    allocationData
                );

                setAllocations((previousAllocations) => [
                    ...previousAllocations,
                    response.data
                ]);
            }

            resetForm();
        } catch (err) {
            console.error("Failed to save allocation:", err);

            const message =
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.response?.data?.["detail"] ||
                "Unable to save allocation. Please try again.";

            setError(message);
            alert(message);
        } finally {
            setSubmitting(false);
        }
    }

    // Delete allocation
    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this allocation?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await api.delete(`/allocations/${id}`);

            setAllocations((previousAllocations) =>
                previousAllocations.filter(
                    (allocation) => String(allocation.id) !== String(id)
                )
            );

            if (String(editId) === String(id)) {
                resetForm();
            }
        } catch (err) {
            console.error("Failed to delete allocation:", err);

            const message =
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to delete allocation. It may be linked to existing records.";

            setError(message);
            alert(message);
        }
    }

    // Edit allocation
    function handleEdit(allocation) {
        setEditId(allocation.id);
        setCategory(allocation.category);
        setAmount(String(allocation.amount));
    }

    // Format month
    function formatMonth(budget) {
        return new Date(
            Number(budget.year),
            Number(budget.month) - 1
        ).toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });
    }

    if (loading) {
        return (
            <div className="allocation-container">
                <h2>Loading allocation data...</h2>
            </div>
        );
    }

    return (
        <div className="allocation-container">

            <div className="allocation-header">
                <h1>Monthly Budget Allocation</h1>
                <p>Plan and manage your monthly budget.</p>
            </div>

            {error && (
                <p role="alert" className="allocation-error">
                    {error}
                </p>
            )}

            {/* Select Monthly Budget */}
            <div className="allocation-form">

                <h2>Select Monthly Budget</h2>

                {monthlyBudgets.length === 0 ? (
                    <p>
                        No monthly budgets found. Create a budget in the
                        Smart Budget Planner first.
                    </p>
                ) : (
                    <select
                        value={selectedBudget ? selectedBudget.id : ""}
                        onChange={(e) => {
                            setSelectedBudgetId(e.target.value);
                            resetForm();
                        }}
                    >
                        <option value="">Select a monthly budget</option>

                        {monthlyBudgets.map((budget) => (
                            <option
                                key={budget.id}
                                value={budget.id}
                            >
                                {formatMonth(budget)} - {budget.planType}
                            </option>
                        ))}
                    </select>
                )}

            </div>

            {selectedBudget && (
                <>

                    {/* Allocation Summary */}
                    <div className="allocation-summary">

                        <div className="allocation-card">
                            <h3>Monthly Income</h3>
                            <p>
                                ₹{monthlyIncome.toLocaleString("en-IN")}
                            </p>
                        </div>

                        <div className="allocation-card">
                            <h3>Savings Reserve</h3>
                            <p>
                                ₹{savingsReserve.toLocaleString("en-IN")}
                            </p>
                        </div>

                        <div className="allocation-card">
                            <h3>Total Allocated</h3>
                            <p>
                                ₹{totalAllocated.toLocaleString("en-IN")}
                            </p>
                        </div>

                        <div className="allocation-card">
                            <h3>Available to Allocate</h3>
                            <p>
                                ₹{unallocated.toLocaleString("en-IN")}
                            </p>
                        </div>

                    </div>

                    {/* Allocation Form */}
                    <div className="allocation-form">

                        <h2>
                            {editId !== null
                                ? "Update Budget Category"
                                : "Add Budget Category"}
                        </h2>

                        <p>
                            Selected budget:{" "}
                            <strong>{formatMonth(selectedBudget)}</strong>
                        </p>

                        <p>
                            Maximum category allocation: ₹
                            {allocationLimit.toLocaleString("en-IN")}
                        </p>

                        <form onSubmit={handleSubmit}>

                            <input
                                type="text"
                                placeholder="Category Name"
                                value={category}
                                onChange={(e) =>
                                    setCategory(e.target.value)
                                }
                                required
                            />

                            <input
                                type="number"
                                placeholder="Allocated Amount"
                                value={amount}
                                onChange={(e) =>
                                    setAmount(e.target.value)
                                }
                                min="0.01"
                                step="0.01"
                                required
                            />

                            <button type="submit" disabled={submitting}>
                                {submitting
                                    ? "Saving..."
                                    : editId !== null
                                        ? "Update Allocation"
                                        : "Add Allocation"}
                            </button>

                            {editId !== null && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    disabled={submitting}
                                >
                                    Cancel Edit
                                </button>
                            )}

                        </form>

                    </div>

                    {/* Allocation List */}
                    <div className="allocation-list">

                        <h2>Your Budget Categories</h2>

                        {budgetAllocations.length === 0 ? (
                            <p>
                                No categories added to this monthly budget.
                            </p>
                        ) : (
                            budgetAllocations.map((allocation) => (
                                <div
                                    className="allocation-item"
                                    key={allocation.id}
                                >

                                    <div>
                                        <h3>{allocation.category}</h3>
                                        <p>{formatMonth(selectedBudget)}</p>
                                    </div>

                                    <div className="allocation-actions">

                                        <h3>
                                            ₹{Number(
                                                allocation.amount
                                            ).toLocaleString("en-IN")}
                                        </h3>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(allocation.id)
                                            }
                                        >
                                            Delete
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleEdit(allocation)
                                            }
                                        >
                                            Edit
                                        </button>

                                    </div>

                                </div>
                            ))
                        )}

                    </div>

                </>
            )}

        </div>
    );
}

export default Allocation;
