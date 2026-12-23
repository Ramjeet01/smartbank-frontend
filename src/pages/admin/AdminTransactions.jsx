import { useEffect, useState } from "react";
import {
    Search,
    RefreshCw,
    Eye,
    X,
    ChevronLeft,
    ChevronRight,
    ArrowDownLeft,
    ArrowUpRight,
    ArrowLeftRight
} from "lucide-react";

import { getAdminTransactions } from "../../services/adminTransactionService";

function AdminTransactions() {

    const [transactions, setTransactions] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [transactionType, setTransactionType] = useState("ALL");

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedTransaction, setSelectedTransaction] = useState(null);

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(amount || 0);

    const formatDate = (date) =>
        new Date(date).toLocaleString("en-IN");

    const fetchTransactions = async () => {

        try {
            setLoading(true);
            setError("");

            const data = await getAdminTransactions(
                keyword,
                page,
                10
            );

            setTransactions(data.content);
            setTotalPages(data.totalPages);
            setTotalElements(data.totalElements);

        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                "Unable to load transactions."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [keyword, page]);

    const filteredTransactions = transactions.filter((transaction) => {
        if (transactionType === "ALL") return true;

        return transaction.transactionType === transactionType;
    });

    const getTransactionIcon = (type) => {
        if (type === "DEPOSIT" || type === "TRANSFER_IN") {
            return <ArrowDownLeft size={17} />;
        }

        if (type === "WITHDRAWAL" || type === "TRANSFER_OUT") {
            return <ArrowUpRight size={17} />;
        }

        return <ArrowLeftRight size={17} />;
    };

    const getTransactionClass = (type) => {
        if (type === "DEPOSIT" || type === "TRANSFER_IN") {
            return "admin-transaction-credit";
        }

        return "admin-transaction-debit";
    };

    const getTransactionLabel = (type) => {
        return type.replaceAll("_", " ");
    };

    return (
        <div className="admin-transactions-page">

            <div className="admin-page-header">
                <div>
                    <h1>Transaction Management</h1>
                    <p>Monitor transactions across all customer accounts.</p>
                </div>

                <button
                    className="admin-refresh-btn"
                    onClick={fetchTransactions}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            <div className="transaction-summary-card">
                <div>
                    <span>Total Transactions</span>
                    <h2>{totalElements}</h2>
                </div>

                <div className="transaction-summary-icon">
                    <ArrowLeftRight size={25} />
                </div>
            </div>

            <div className="admin-transaction-toolbar">

                <div className="admin-search-box">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search reference, account, customer..."
                        value={keyword}
                        onChange={(e) => {
                            setKeyword(e.target.value);
                            setPage(0);
                        }}
                    />
                </div>

                <select
                    value={transactionType}
                    onChange={(e) =>
                        setTransactionType(e.target.value)
                    }
                >
                    <option value="ALL">All Types</option>
                    <option value="DEPOSIT">Deposit</option>
                    <option value="WITHDRAWAL">Withdrawal</option>
                    <option value="TRANSFER_IN">Transfer In</option>
                    <option value="TRANSFER_OUT">Transfer Out</option>
                </select>

            </div>

            {error && (
                <div className="admin-error-message">
                    {error}
                </div>
            )}

            <div className="admin-table-container">

                <table className="admin-table">

                    <thead>
                        <tr>
                            <th>Reference</th>
                            <th>Customer</th>
                            <th>Account</th>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>

                        {loading ? (
                            <tr>
                                <td colSpan="7" className="admin-table-empty">
                                    Loading transactions...
                                </td>
                            </tr>
                        ) : filteredTransactions.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="admin-table-empty">
                                    No transactions found.
                                </td>
                            </tr>
                        ) : (
                            filteredTransactions.map((transaction) => (

                                <tr key={transaction.id}>

                                    <td>
                                        <strong>
                                            {transaction.referenceNumber}
                                        </strong>
                                    </td>

                                    <td>
                                        <div className="admin-customer-cell">
                                            <strong>
                                                {transaction.customerName}
                                            </strong>
                                            <span>
                                                {transaction.customerEmail}
                                            </span>
                                        </div>
                                    </td>

                                    <td>{transaction.accountNumber}</td>

                                    <td>
                                        <span className={`admin-transaction-type ${getTransactionClass(transaction.transactionType)}`}>
                                            {getTransactionIcon(transaction.transactionType)}
                                            {getTransactionLabel(transaction.transactionType)}
                                        </span>
                                    </td>

                                    <td>
                                        <strong>
                                            {formatCurrency(transaction.amount)}
                                        </strong>
                                    </td>

                                    <td>
                                        {formatDate(transaction.transactionDate)}
                                    </td>

                                    <td>
                                        <button
                                            className="admin-view-btn"
                                            onClick={() =>
                                                setSelectedTransaction(transaction)
                                            }
                                            title="View details"
                                        >
                                            <Eye size={17} />
                                        </button>
                                    </td>

                                </tr>

                            ))
                        )}

                    </tbody>

                </table>

            </div>

            <div className="admin-pagination">

                <span>
                    Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
                </span>

                <div>
                    <button
                        disabled={page === 0 || loading}
                        onClick={() => setPage((prev) => prev - 1)}
                    >
                        <ChevronLeft size={18} />
                    </button>

                    <button
                        disabled={page >= totalPages - 1 || loading}
                        onClick={() => setPage((prev) => prev + 1)}
                    >
                        <ChevronRight size={18} />
                    </button>
                </div>

            </div>

            {selectedTransaction && (

                <div
                    className="account-modal-overlay"
                    onClick={() => setSelectedTransaction(null)}
                >

                    <div
                        className="account-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="account-modal-header">
                            <h2>Transaction Details</h2>

                            <button
                                onClick={() => setSelectedTransaction(null)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="transaction-details">

                            <div>
                                <span>Reference Number</span>
                                <strong>
                                    {selectedTransaction.referenceNumber}
                                </strong>
                            </div>

                            <div>
                                <span>Transfer Reference</span>
                                <strong>
                                    {selectedTransaction.transferReference || "N/A"}
                                </strong>
                            </div>

                            <div>
                                <span>Transaction Type</span>
                                <strong>
                                    {getTransactionLabel(selectedTransaction.transactionType)}
                                </strong>
                            </div>

                            <div>
                                <span>Amount</span>
                                <strong>
                                    {formatCurrency(selectedTransaction.amount)}
                                </strong>
                            </div>

                            <div>
                                <span>Balance After Transaction</span>
                                <strong>
                                    {formatCurrency(selectedTransaction.balanceAfter)}
                                </strong>
                            </div>

                            <div>
                                <span>Account Number</span>
                                <strong>
                                    {selectedTransaction.accountNumber}
                                </strong>
                            </div>

                            <div>
                                <span>Customer Name</span>
                                <strong>
                                    {selectedTransaction.customerName}
                                </strong>
                            </div>

                            <div>
                                <span>Customer Email</span>
                                <strong>
                                    {selectedTransaction.customerEmail}
                                </strong>
                            </div>

                            <div>
                                <span>Transaction Date</span>
                                <strong>
                                    {formatDate(selectedTransaction.transactionDate)}
                                </strong>
                            </div>

                            <div>
                                <span>Description</span>
                                <strong>
                                    {selectedTransaction.description || "N/A"}
                                </strong>
                            </div>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminTransactions;