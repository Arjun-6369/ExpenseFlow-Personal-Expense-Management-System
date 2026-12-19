
import { NavLink } from "react-router-dom";
import "../styles/Sidebar.css";

function Sidebar({ user, onLogout }) {
    return (
        <div className="Side">
            <nav>
                <h2>Expense Flow</h2>

                {user && (
                    <div className="sidebar-user">
                        <p>Welcome,</p>
                        <strong>{user.name}</strong>
                    </div>
                )}

                <ul className="side-nav">
                    <li><NavLink to="/">Dashboard</NavLink></li>
                    <li><NavLink to="/income">Income</NavLink></li>
                    <li><NavLink to="/allocation">Allocation</NavLink></li>
                    <li><NavLink to="/expenses">Expenses</NavLink></li>
                    <li><NavLink to="/budgets">Budgets</NavLink></li>
                    <li><NavLink to="/savings">Savings</NavLink></li>
                    <li><NavLink to="/reports">Reports</NavLink></li>
                </ul>

                <button
                    type="button"
                    className="logout-button"
                    onClick={onLogout}
                >
                    Logout
                </button>
            </nav>
        </div>
    );
}

export default Sidebar;