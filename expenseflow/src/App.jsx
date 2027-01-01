
import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import Dashboard from "../pages/Dashboard";
import Income from "../pages/Income";
import Allocation from "../pages/Allocation";
import Expense from "../pages/Expenses";
import Budgets from "../pages/Budgets";
import Savings from "../pages/Savings";
import Reports from "../pages/Reports";
import Login from "../pages/Login";
import Register from "../pages/Register";

import "./App.css";

function MainLayout({ user, onLogout }) {
    const [incomes, setIncomes] = useState([]);
    const [allocations, setAllocations] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [savings, setSavings] = useState([]);
    const [monthlyBudgets, setMonthlyBudgets] = useState([]);
    const [settlements, setSettlements] = useState([]);

    return (
        <div className="app-layout">
            <Sidebar user={user} onLogout={onLogout} />

            <main className="app-content">
                <div className="page-content">
                    <Routes>
                        <Route
                            path="/"
                            element={
                                <Dashboard
                                    incomes={incomes}
                                    expenses={expenses}
                                    savings={savings}
                                    allocations={allocations}
                                    monthlyBudgets={monthlyBudgets}
                                />
                            }
                        />

                        <Route
                            path="/income"
                            element={
                                <Income
                                    incomes={incomes}
                                    setIncomes={setIncomes}
                                />
                            }
                        />

                        <Route
                            path="/allocation"
                            element={
                                <Allocation
                                    incomes={incomes}
                                    allocations={allocations}
                                    setAllocations={setAllocations}
                                    monthlyBudgets={monthlyBudgets}
                                />
                            }
                        />

                        <Route
                            path="/expenses"
                            element={
                                <Expense
                                    incomes={incomes}
                                    allocations={allocations}
                                    expenses={expenses}
                                    setExpenses={setExpenses}
                                />
                            }
                        />

                        <Route
                            path="/budgets"
                            element={
                                <Budgets
                                    incomes={incomes}
                                    monthlyBudgets={monthlyBudgets}
                                    setMonthlyBudgets={setMonthlyBudgets}
                                    allocations={allocations}
                                    setAllocations={setAllocations}
                                    expenses={expenses}
                                    setSavings={setSavings}
                                    settlements={settlements}
                                    setSettlements={setSettlements}
                                />
                            }
                        />

                        <Route
                            path="/savings"
                            element={
                                <Savings
                                    savings={savings}
                                    setSavings={setSavings}
                                />
                            }
                        />

                        <Route
                            path="/reports"
                            element={<Reports />}
                        />

                        <Route
                            path="*"
                            element={<Navigate to="/" replace />}
                        />
                    </Routes>
                </div>

                <footer className="app-footer">
                    <span>ExpenseFlow – Personal Expense Management System</span>
                    <strong>Developed by Arjun</strong>
                </footer>
            </main>
        </div>
    );
}

function AppRoutes() {
    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || null;
        } catch {
            return null;
        }
    });

    const handleLogin = (response) => {
        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.user));

        setToken(response.token);
        setUser(response.user);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
    };

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    token
                        ? <Navigate to="/" replace />
                        : <Login onLogin={handleLogin} />
                }
            />

            <Route
                path="/register"
                element={
                    token
                        ? <Navigate to="/" replace />
                        : <Register />
                }
            />

            <Route
                path="/*"
                element={
                    token
                        ? <MainLayout user={user} onLogout={handleLogout} />
                        : <Navigate to="/login" replace />
                }
            />
        </Routes>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppRoutes />
        </BrowserRouter>
    );
}

export default App;
