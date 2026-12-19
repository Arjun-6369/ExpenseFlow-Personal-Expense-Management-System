
import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/Income.css";

function Income({ incomes, setIncomes }) {

    const [source, setSource] = useState("");
    const [amount, setAmount] = useState("");
    const [date, setDate] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Load income records from the backend
    useEffect(() => {

        async function fetchIncomes() {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/incomes");

                setIncomes(response.data);

            } catch (error) {
                console.error("Failed to load incomes:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to load income records. Check your backend connection."
                );

            } finally {
                setLoading(false);
            }
        }

        fetchIncomes();

    }, [setIncomes]);

    // Add a new income record
    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setSubmitting(true);
            setError("");

            const newIncome = {
                source: source.trim(),
                amount: Number(amount),
                date: date,
                description: description.trim()
            };

            const response = await api.post("/incomes", newIncome);

            // Use the record returned by the backend
            setIncomes((prevIncomes) => [
                ...prevIncomes,
                response.data
            ]);

            setSource("");
            setAmount("");
            setDate("");
            setDescription("");

        } catch (error) {
            console.error("Failed to add income:", error);

            setError(
                error.response?.data?.message ||
                "Unable to save income. Please try again."
            );

        } finally {
            setSubmitting(false);
        }
    }

    const totalIncome = incomes.reduce(
        (total, income) => total + Number(income.amount),
        0
    );

    return (
        <div className="income-container">

            <div className="income-management">

                <h2>Manage Your Income Source</h2>

                <p>Manage your monthly income sources</p>

                {error && <p className="error-message">{error}</p>}

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        placeholder="Source Income"
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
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
                        {submitting ? "Saving..." : "Submit"}
                    </button>

                </form>

            </div>

            <div className="total-income">

                <h2>Total Income</h2>

                <h3>
                    {totalIncome.toLocaleString("en-IN", {
                        style: "currency",
                        currency: "INR"
                    })}
                </h3>

            </div>

            <div className="income-list">

                <h2>Income Sources</h2>

                {loading ? (
                    <p>Loading income records...</p>
                ) : incomes.length === 0 ? (
                    <p>No income sources added yet.</p>
                ) : (
                    incomes.map((income) => (
                        <div key={income.id} className="income-item">

                            <h3>{income.source}</h3>

                            <p>
                                Amount: {Number(income.amount).toLocaleString("en-IN", {
                                    style: "currency",
                                    currency: "INR"
                                })}
                            </p>

                            <p>Date: {income.date}</p>

                            <p>{income.description}</p>

                        </div>
                    ))
                )}

            </div>

        </div>
    );
}

export default Income;
