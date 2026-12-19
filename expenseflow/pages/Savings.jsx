
import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/Savings.css";

function Savings({ target, setTarget, savings, setSavings }) {

    const [amount, setAmount] = useState("");
    const [date, setDate] = useState(
        () => new Date().toISOString().slice(0, 10)
    );
    const [description, setDescription] = useState("");
    const [editId, setEditId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Load savings records from backend
    useEffect(() => {
        async function fetchSavings() {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/savings");
                setSavings(response.data);

            } catch (error) {
                console.error("Failed to load savings:", error);

                setError(
                    error.response?.data?.detail ||
                    error.response?.data?.message ||
                    "Unable to load savings records. Check your backend connection."
                );
            } finally {
                setLoading(false);
            }
        }

        fetchSavings();
    }, [setSavings]);

    // Calculate total savings
    const totalSaved = savings.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );

    // Calculate savings progress
    const progress = Number(target) > 0
        ? (totalSaved / Number(target)) * 100
        : 0;

    // Reset form
    function resetForm() {
        setAmount("");
        setDate(new Date().toISOString().slice(0, 10));
        setDescription("");
        setEditId(null);
    }

    // Add or update savings record
    async function handleSubmit(e) {
        e.preventDefault();

        const newAmount = Number(amount);

        if (!Number.isFinite(newAmount) || newAmount <= 0) {
            alert("Enter a valid savings amount");
            return;
        }

        if (!date) {
            alert("Please select a savings date");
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

                setSavings((previousSavings) =>
                    previousSavings.map((saving) =>
                        saving.id === editId ? response.data : saving
                    )
                );

            } else {

                const response = await api.post(
                    "/savings",
                    savingData
                );

                setSavings((previousSavings) => [
                    ...previousSavings,
                    response.data
                ]);
            }

            resetForm();

        } catch (error) {
            console.error("Failed to save savings:", error);

            setError(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to save savings. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    // Edit savings record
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

    // Delete savings record
    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this savings record?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await api.delete(`/savings/${id}`);

            setSavings((previousSavings) =>
                previousSavings.filter(
                    (saving) => saving.id !== id
                )
            );

            if (editId === id) {
                resetForm();
            }

        } catch (error) {
            console.error("Failed to delete savings:", error);

            setError(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Unable to delete savings. Please try again."
            );
        }
    }

    // Format date safely
    function formatDate(value) {
        if (!value) return "Date not available";

        const parsedDate = new Date(`${value}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) {
            return value;
        }

        return parsedDate.toLocaleDateString("en-IN");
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

            {error && (
                <p className="error-message">{error}</p>
            )}

            {/* Savings Summary */}
            <div className="savings-summary">

                <div className="savings-card">
                    <h3>Savings Target</h3>
                    <p>
                        ₹{Number(target || 0).toLocaleString("en-IN")}
                    </p>
                </div>

                <div className="savings-card">
                    <h3>Total Saved</h3>
                    <p>
                        ₹{totalSaved.toLocaleString("en-IN")}
                    </p>
                </div>

                <div className="savings-card">
                    <h3>Remaining Target</h3>
                    <p>
                        ₹{Math.max(
                            0,
                            Number(target || 0) - totalSaved
                        ).toLocaleString("en-IN")}
                    </p>
                </div>

            </div>

            {/* Savings Target */}
            <div className="savings-target">

                <h2>Set Monthly Savings Target</h2>

                <input
                    type="number"
                    placeholder="Enter savings target"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    min="0"
                    step="0.01"
                />

            </div>

            {/* Record Savings */}
            <div className="savings-form">

                <h2>
                    {editId !== null ? "Update Savings" : "Record Savings"}
                </h2>

                <form onSubmit={handleSubmit}>

                    <input
                        type="number"
                        placeholder="Enter amount saved"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        min="0.01"
                        step="0.01"
                        required
                    />

                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />

                    <input
                        type="text"
                        placeholder="Description (optional)"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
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

            {/* Savings Progress */}
            <div className="savings-progress">

                <h2>Savings Progress</h2>

                <p>{progress.toFixed(1)}% Completed</p>

                <div className="progress-bar">

                    <div
                        className="progress-fill"
                        style={{
                            width: `${Math.min(progress, 100)}%`
                        }}
                    ></div>

                </div>

            </div>

            {/* Savings Records */}
            <div className="savings-list">

                <h2>Savings Records</h2>

                {savings.length === 0 ? (

                    <p>No savings records yet.</p>

                ) : (

                    [...savings]
                        .sort((a, b) =>
                            (b.date || "").localeCompare(a.date || "")
                        )
                        .map((saving) => (

                            <div className="saving-item" key={saving.id}>

                                <div>
                                    <h3>
                                        ₹{Number(saving.amount || 0)
                                            .toLocaleString("en-IN")}
                                    </h3>

                                    <p>
                                        {saving.description || "Savings record"}
                                    </p>

                                    <small>
                                        {formatDate(
                                            saving.date || saving.settlementDate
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
