
import { useEffect, useState } from "react";
import { Plus, Wallet, RefreshCw, X } from "lucide-react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function Accounts() {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        accountType: "SAVINGS"
    });

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(Number(amount || 0));

    async function fetchAccounts() {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/accounts/me");
            setAccounts(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load accounts."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchAccounts();
    }, []);

    function handleChange(event) {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    }

    async function handleCreateAccount(event) {
        event.preventDefault();

        try {
            setSubmitting(true);
            setError("");

            await api.post("/api/accounts", formData);

            setShowForm(false);
            setFormData({ accountType: "SAVINGS" });

            await fetchAccounts();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create account."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <Navbar />

                <section className="dashboard-content">

                    <div className="accounts-page-heading">
                        <div>
                            <h1>My Accounts</h1>
                            <p className="dashboard-subtitle">
                                Manage your SmartBank accounts.
                            </p>
                        </div>

                        <div className="account-actions">
                            <button
                                className="refresh-button"
                                onClick={fetchAccounts}
                            >
                                <RefreshCw size={17} />
                                Refresh
                            </button>

                            <button
                                className="create-account-button"
                                onClick={() => setShowForm(true)}
                            >
                                <Plus size={18} />
                                Open Account
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    {loading ? (
                        <p>Loading accounts...</p>
                    ) : accounts.length === 0 ? (
                        <div className="empty-state">
                            <Wallet size={40} />
                            <h3>No accounts available</h3>
                            <p>Open your first bank account.</p>
                        </div>
                    ) : (
                        <div className="accounts-grid">
                            {accounts.map((account) => (
                                <div className="account-card" key={account.id}>
                                    <div className="account-card-top">
                                        <Wallet size={25} />
                                        <span className="account-status">
                                            {account.status || "ACTIVE"}
                                        </span>
                                    </div>

                                    <h3>{account.accountType}</h3>

                                    <p>
                                        Account Number: {account.accountNumber}
                                    </p>

                                    <h2>
                                        {formatCurrency(account.balance)}
                                    </h2>
                                </div>
                            ))}
                        </div>
                    )}

                    {showForm && (
                        <div className="modal-overlay">
                            <div className="account-modal">
                                <div className="modal-heading">
                                    <h2>Open New Account</h2>

                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                    >
                                        <X size={22} />
                                    </button>
                                </div>

                                <form onSubmit={handleCreateAccount}>
                                    <label>Account Type</label>

                                    <select
                                        name="accountType"
                                        value={formData.accountType}
                                        onChange={handleChange}
                                    >
                                        <option value="SAVINGS">
                                            Savings Account
                                        </option>

                                        <option value="CURRENT">
                                            Current Account
                                        </option>
                                    </select>

                                    <button
                                        className="create-account-button modal-submit"
                                        type="submit"
                                        disabled={submitting}
                                    >
                                        {submitting
                                            ? "Creating..."
                                            : "Create Account"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                </section>
            </main>
        </div>
    );
}

export default Accounts;
