import { useEffect, useState } from "react";

import {
    Search,
    Wallet,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Eye,
    ShieldCheck,
    ShieldBan
} from "lucide-react";

import {
    getAdminAccounts,
    updateAdminAccountStatus
} from "../../services/adminAccountService";

function AdminAccounts() {

    const [accounts, setAccounts] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);

    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [selectedAccount, setSelectedAccount] = useState(null);

    const pageSize = 10;

    useEffect(() => {
        fetchAccounts();
    }, [search, page]);

    const fetchAccounts = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAdminAccounts(search, page, pageSize);

            setAccounts(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalElements(data.totalElements || 0);

        } catch (error) {
            console.error(error);
            setError(
                error.response?.data?.message ||
                "Unable to load bank accounts."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(0);
        setSearch(keyword.trim());
    };

    const handleReset = () => {
        setKeyword("");
        setSearch("");
        setPage(0);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const handleStatusChange = async (account) => {

        const newStatus =
            account.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";

        const confirmed = window.confirm(
            `Are you sure you want to ${newStatus === "BLOCKED" ? "block" : "activate"} account ${account.accountNumber}?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(account.id);
            setMessage("");
            setError("");

            await updateAdminAccountStatus(account.id, newStatus);

            setAccounts((previous) =>
                previous.map((item) =>
                    item.id === account.id
                        ? { ...item, status: newStatus }
                        : item
                )
            );

            setSelectedAccount((previous) =>
                previous?.id === account.id
                    ? { ...previous, status: newStatus }
                    : previous
            );

            setMessage(`Account ${newStatus.toLowerCase()} successfully.`);

        } catch (error) {
            console.error(error);
            setError(
                error.response?.data?.message ||
                "Unable to update account status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="admin-accounts-page">

            <div className="admin-page-header">
                <div>
                    <h1>Account Monitoring</h1>
                    <p>Monitor customer bank accounts and manage account status.</p>
                </div>

                <button
                    className="admin-refresh-button"
                    onClick={fetchAccounts}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            <div className="account-summary-card">
                <div className="account-summary-icon">
                    <Wallet size={25} />
                </div>

                <div>
                    <p>Total Bank Accounts</p>
                    <h2>{totalElements}</h2>
                </div>
            </div>

            {message && (
                <div className="account-success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="account-error-message">
                    {error}
                </div>
            )}

            <div className="customer-search-card">
                <form
                    className="customer-search-form"
                    onSubmit={handleSearch}
                >
                    <div className="customer-search-input">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search account number, customer name or email..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                    </div>

                    <button type="submit">Search</button>

                    <button
                        type="button"
                        className="customer-reset-button"
                        onClick={handleReset}
                    >
                        Reset
                    </button>
                </form>
            </div>

            <div className="customer-table-card">

                <div className="customer-table-header">
                    <h3>All Bank Accounts</h3>
                    <span>{totalElements} accounts</span>
                </div>

                {loading ? (
                    <div className="customer-message">
                        Loading accounts...
                    </div>
                ) : accounts.length === 0 ? (
                    <div className="customer-message">
                        No accounts found.
                    </div>
                ) : (
                    <div className="customer-table-wrapper">

                        <table className="admin-customer-table">

                            <thead>
                                <tr>
                                    <th>Account Number</th>
                                    <th>Customer</th>
                                    <th>Account Type</th>
                                    <th>Balance</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {accounts.map((account) => (

                                    <tr key={account.id}>

                                        <td>{account.accountNumber}</td>

                                        <td>
                                            <strong>{account.customerName}</strong>
                                            <br />
                                            <small>{account.customerEmail}</small>
                                        </td>

                                        <td>{account.accountType}</td>

                                        <td>
                                            {formatCurrency(account.balance)}
                                        </td>

                                        <td>
                                            <span className={`account-status ${account.status.toLowerCase()}`}>
                                                {account.status}
                                            </span>
                                        </td>

                                        <td>{formatDate(account.createdAt)}</td>

                                        <td>
                                            <div className="account-action-buttons">

                                                <button
                                                    title="View account details"
                                                    onClick={() => setSelectedAccount(account)}
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                <button
                                                    title={account.status === "ACTIVE" ? "Block account" : "Activate account"}
                                                    disabled={updatingId === account.id}
                                                    className={account.status === "ACTIVE" ? "block-action" : "activate-action"}
                                                    onClick={() => handleStatusChange(account)}
                                                >
                                                    {account.status === "ACTIVE"
                                                        ? <ShieldBan size={17} />
                                                        : <ShieldCheck size={17} />
                                                    }
                                                </button>

                                            </div>
                                        </td>

                                    </tr>

                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

                {!loading && totalElements > 0 && (
                    <div className="customer-pagination">

                        <p>
                            Page {page + 1} of {Math.max(totalPages, 1)}
                        </p>

                        <div>
                            <button
                                disabled={page === 0}
                                onClick={() => setPage((previous) => previous - 1)}
                            >
                                <ChevronLeft size={18} />
                                Previous
                            </button>

                            <button
                                disabled={page >= totalPages - 1}
                                onClick={() => setPage((previous) => previous + 1)}
                            >
                                Next
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {selectedAccount && (
                <div
                    className="account-modal-overlay"
                    onClick={() => setSelectedAccount(null)}
                >
                    <div
                        className="account-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="account-modal-header">
                            <h2>Account Details</h2>

                            <button onClick={() => setSelectedAccount(null)}>
                                ×
                            </button>
                        </div>

                        <div className="account-modal-content">
                            <p><strong>Account Number:</strong> {selectedAccount.accountNumber}</p>
                            <p><strong>Customer:</strong> {selectedAccount.customerName}</p>
                            <p><strong>Email:</strong> {selectedAccount.customerEmail}</p>
                            <p><strong>Account Type:</strong> {selectedAccount.accountType}</p>
                            <p><strong>Balance:</strong> {formatCurrency(selectedAccount.balance)}</p>
                            <p><strong>Status:</strong> {selectedAccount.status}</p>
                            <p><strong>Created:</strong> {formatDate(selectedAccount.createdAt)}</p>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminAccounts;