
import { useState } from "react";
import { NavLink } from "react-router-dom";
import "../styles/Sidebar.css";

function Sidebar({ user, onLogout }) {
    const [isOpen, setIsOpen] = useState(false);

    const closeMenu = () => setIsOpen(false);

    return (
        <>
            <div className="mobile-topbar">
                <button
                    type="button"
                    className="mobile-menu-button"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={isOpen}
                >
                    {isOpen ? "✕" : "☰"}
                </button>

                <h2>Expense Flow</h2>
            </div>

            {isOpen && (
                <button
                    type="button"
                    className="sidebar-overlay"
                    onClick={closeMenu}
                    aria-label="Close navigation menu"
                />
            )}

            <aside className={`Side ${isOpen ? "sidebar-open" : ""}`}>
                <nav>
                    <h2>Expense Flow</h2>

                    {user && (
                        <div className="sidebar-user">
                            <p>Welcome,</p>
                            <strong>{user.name}</strong>
                        </div>
                    )}

                    <ul className="side-nav">
                        <li>
                            <NavLink to="/" onClick={closeMenu}>
                                Dashboard
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/income" onClick={closeMenu}>
                                Income
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/allocation" onClick={closeMenu}>
                                Allocation
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/expenses" onClick={closeMenu}>
                                Expenses
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/budgets" onClick={closeMenu}>
                                Budgets
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/savings" onClick={closeMenu}>
                                Savings
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/reports" onClick={closeMenu}>
                                Reports
                            </NavLink>
                        </li>
                    </ul>

                    <button
                        type="button"
                        className="logout-button"
                        onClick={onLogout}
                    >
                        Logout
                    </button>
                </nav>
            </aside>
        </>
    );
}

export default Sidebar;
