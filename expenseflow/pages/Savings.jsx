import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "../styles/Savings.css";

function Savings({ savings, setSavings }) {
    const [amount, setAmount] = useState("");
    const [date, setDate] = useState(
        () => new Date().toISOString().slice(0, 10)
    );
    const [description, setDescription] = useState("");
    const [editId, setEditId] = useState(null);

    const [savingsTarget, setSavingsTarget] = useState(0);
    const [budgetExists, setBudgetExists] = useState(false);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    useEffect(() => {
        let active = true;

        async function loadSavingsData() {
            try {
                setLoading(true);
                setError("");

                const [savingsResponse, budgetsResponse] =
                    await Promise.all([
                        api.get("/savings"),
                        api.get("/monthly-budgets")
                    ]);

                if (!active) return;

                const savingsRecords = Array.isArray(savingsResponse.data)
                    ? savingsResponse.data
                    : [];

                const budgets = Array.isArray(budgetsResponse.data)
                    ? budgetsResponse.data
                    : [];

                setSavings(savingsRecords);

                const currentBudget = budgets.find((budget) =>
                    Number(budget.month) === currentMonth &&
                    Number(budget.year) === currentYear
                );

                if (currentBudget) {
                    const summaryResponse = await api.get(
                        `/monthly-budgets/${currentBudget.id}/summary`
                    );

                    if (active) {
                        setSavingsTarget(
                            Number(summaryResponse.data?.savingsTarget || 0)
                        );
                        setBudgetExists(true);
                    }
                } else if (active) {
                    setSavingsTarget(0);
                    setBudgetExists(false);
                }

            } catch (requestError) {
                console.error(
                    "Failed to load savings data:",
                    requestError
                );

                if (active) {
                    setError(
                        requestError.response?.data?.detail ||
                        requestError.response?.data?.message ||
                        "Unable to load savings information. Check your backend connection."
                    );
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadSavingsData();

        return () => {
            active = false;
        };
    }, [currentMonth, currentYear, setSavings]);

    const currentMonthSavings = useMemo(() => {
        return savings.filter((saving) => {
            if (!saving.date) return false;

            const savingDate = new Date(`${saving.date}T00:00:00`);

            return (
                savingDate.getMonth() + 1 === currentMonth &&
                savingDate.getFullYear() === currentYear
            );
        });
    }, [savings, currentMonth, currentYear]);

    const totalSaved = currentMonthSavings.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );

    const progress = savingsTarget > 0
        ? (totalSaved / savingsTarget) * 100
        : 0;

    const remainingTarget = Math.max(
        0,
        savingsTarget - totalSaved
    );

    const monthLabel = new Date(
        currentYear,
        currentMonth - 1,
        1
    ).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    function resetForm() {
        setAmount("");
        setDate(new Date().toISOString().slice(0, 10));
        setDescription("");
        setEditId(null);
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const newAmount = Number(amount);

        if (!Number.isFinite(newAmount) || newAmount <= 0) {
            setError("Enter a valid savings amount greater than zero.");
            return;
        }

        if (!date) {
            setError("Please select a savings date.");
            return;
        }

        const savingData = {
            amount: newAmount,
            date,
            description: description.trim() || "Manual savings"
        };

        try {
            setSubmitting(true);
            setError("");

            if (editId !== null) {
                const response = await api.put(
                    `/savings/${editId}`,
                    savingData
                );

                setSavings((previous) =>
                    previous.map((item) =>
                        item.id === editId ? response.data : item
                    )
                );

            } else {
                const response = await api.post(
                    "/savings",
                    savingData
                );

                setSavings((previous) => [
                    ...previous,
                    response.data
                ]);
            }

            resetForm();

        } catch (requestError) {
            console.error("Failed to save savings:", requestError);

            setError(
                requestError.response?.data?.detail ||
                requestError.response?.data?.message ||
                "Unable to save savings. Please try again."
            );

        } finally {
            setSubmitting(false);
        }
    }

    function handleEdit(saving) {
        setEditId(saving.id);
        setAmount(String(saving.amount));
        setDate(saving.date);
        setDescription(saving.description || "");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    async function handleDelete(id) {
        if (!window.confirm(
            "Are you sure you want to delete this savings record?"
        )) {
            return;
        }

        try {
            setError("");

            await api.delete(`/savings/${id}`);

            setSavings((previous) =>
                previous.filter((item) => item.id !== id)
            );

            if (editId === id) {
                resetForm();
            }

        } catch (requestError) {
            console.error("Failed to delete savings:", requestError);

            setError(
                requestError.response?.data?.detail ||
                requestError.response?.data?.message ||
                "Unable to delete savings. Please try again."
            );
        }
    }

    function formatDate(value) {
        if (!value) return "Date not available";

        const parsedDate = new Date(`${value}T00:00:00`);

        return Number.isNaN(parsedDate.getTime())
            ? value
            : parsedDate.toLocaleDateString("en-IN");
    }

    if (loading) {
        return (
            <div className="savings-container">
                <h1>Loading savings...</h1>
            </div>
        );
    }

    return (
        <div className="savings-container">

            <h1>Savings Management</h1>

            <p>{monthLabel} summary</p>

            {error && (
                <p className="error-message">{error}</p>
            )}

            <div className="savings-summary">

                <div className="savings-card">
                    <h3>Monthly Savings Target</h3>
                    <p>
                        ₹{savingsTarget.toLocaleString("en-IN")}
                    </p>
                </div>

                <div className="savings-card">
                    <h3>Saved This Month</h3>
                    <p>
                        ₹{totalSaved.toLocaleString("en-IN")}
                    </p>
                </div>

                <div className="savings-card">
                    <h3>Remaining Target</h3>
                    <p>
                        ₹{remainingTarget.toLocaleString("en-IN")}
                    </p>
                </div>

            </div>

            <div className="savings-target">

                <h2>Target from Your Monthly Budget</h2>

                {budgetExists ? (
                    <p>
                        This target is calculated automatically from
                        your monthly income and the savings percentage
                        in your {monthLabel} budget. To change it,
                        update the savings percentage in Budget Planner.
                    </p>
                ) : (
                    <p>
                        No budget exists for {monthLabel}.
                        Create this month's budget in Budget Planner
                        to calculate your savings target.
                    </p>
                )}

            </div>

            <div className="savings-form">

                <h2>
                    {editId !== null
                        ? "Update Savings"
                        : "Record Savings"}
                </h2>

                <form onSubmit={handleSubmit}>

                    <input
                        type="number"
                        placeholder="Enter amount saved"
                        value={amount}
                        onChange={(event) =>
                            setAmount(event.target.value)
                        }
                        min="0.01"
                        step="0.01"
                        required
                    />

                    <input
                        type="date"
                        value={date}
                        onChange={(event) =>
                            setDate(event.target.value)
                        }
                        required
                    />

                    <input
                        type="text"
                        placeholder="Description (optional)"
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                    />

                    <button type="submit" disabled={submitting}>
                        {submitting
                            ? "Saving..."
                            : editId !== null
                                ? "Update Savings"
                                : "Add Savings"}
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

            </div>

            <div className="savings-progress">

                <h2>Monthly Savings Progress</h2>

                <p>{progress.toFixed(1)}% Completed</p>

                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${Math.min(progress, 100)}%`
                        }}
                    />
                </div>

            </div>

            <div className="savings-list">

                <h2>Savings Records</h2>

                {savings.length === 0 ? (
                    <p>No savings records yet.</p>
                ) : (
                    [...savings]
                        .sort((a, b) =>
                            (b.date || "").localeCompare(b.date || "")
                        )
                        .map((saving) => (
                            <div
                                className="saving-item"
                                key={saving.id}
                            >
                                <div>
                                    <h3>
                                        ₹{Number(saving.amount || 0)
                                            .toLocaleString("en-IN")}
                                    </h3>

                                    <p>
                                        {saving.description ||
                                            "Savings record"}
                                    </p>

                                    <small>
                                        {formatDate(
                                            saving.date ||
                                            saving.settlementDate
                                        )}
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleEdit(saving)}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(saving.id)}
                                >
                                    Delete
                                </button>
                            </div>
                        ))
                )}

            </div>

        </div>
    );
}

export default Savings;