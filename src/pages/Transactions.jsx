
import { useEffect, useState } from "react";

import {
    Search,
    ArrowDownLeft,
    ArrowUpRight,
    RefreshCw,
    Receipt
} from "lucide-react";

import api from "../services/api";
import { getTransactionHistory } from "../services/transactionService";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";


function Transactions() {

    const [accounts, setAccounts] = useState([]);
    const [transactions, setTransactions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);


    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(Number(amount || 0));


    const isCredit = (type) =>
        ["DEPOSIT", "TRANSFER_IN"].includes(type);


    // Fetch all account transaction histories
    async function fetchTransactions() {

        try {

            setLoading(true);
            setError("");

            const accountResponse = await api.get("/api/accounts/me");

            const accountList = Array.isArray(accountResponse.data)
                ? accountResponse.data
                : [];

            setAccounts(accountList);

            if (accountList.length === 0) {
                setTransactions([]);
                setTotalPages(0);
                return;
            }

            const results = await Promise.all(
                accountList.map(account =>
                    getTransactionHistory(account.id)
                )
            );

            const allTransactions = results.flatMap(result =>
                Array.isArray(result)
                    ? result
                    : result.content || []
            );

            // Sort newest first
            allTransactions.sort((a, b) =>
                new Date(b.transactionDate) -
                new Date(a.transactionDate)
            );

            // Apply filters
            const filtered = allTransactions.filter(transaction => {

                const matchesType =
                    typeFilter === "ALL" ||
                    transaction.type === typeFilter;

                const searchableText = [
                    transaction.type,
                    transaction.description,
                    transaction.referenceNumber,
                    transaction.accountNumber
                ].filter(Boolean).join(" ").toLowerCase();

                const matchesSearch =
                    searchableText.includes(search.toLowerCase());

                const transactionDate =
                    transaction.transactionDate
                        ? new Date(transaction.transactionDate)
                        : null;

                const matchesFrom =
                    !dateFrom ||
                    (transactionDate &&
                        transactionDate >= new Date(dateFrom));

                const matchesTo =
                    !dateTo ||
                    (transactionDate &&
                        transactionDate < new Date(
                            new Date(dateTo).getTime() +
                            24 * 60 * 60 * 1000
                        ));

                return (
                    matchesType &&
                    matchesSearch &&
                    matchesFrom &&
                    matchesTo
                );
            });

            // Frontend pagination
            const pageSize = 10;

            const calculatedPages = Math.ceil(
                filtered.length / pageSize
            );

            setTotalPages(calculatedPages);

            const start = page * pageSize;

            setTransactions(
                filtered.slice(start, start + pageSize)
            );

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.message ||
                "Unable to load transaction history."
            );

        } finally {

            setLoading(false);

        }

    }


    // Fetch whenever filters or page change
    useEffect(() => {
        fetchTransactions();
    }, [page, search, typeFilter, dateFrom, dateTo]);


    // Reset page when filters change
    function handleFilterChange(callback) {
        setPage(0);
        callback();
    }


    return (

        <div className="dashboard-layout">

            <Sidebar />

            <main className="dashboard-main">

                <Navbar />

                <section className="dashboard-content">

                    <div className="transactions-page-heading">

                        <div>
                            <h1>Transaction History</h1>

                            <p className="dashboard-subtitle">
                                View and manage your banking activity.
                            </p>
                        </div>

                        <button
                            className="refresh-button"
                            onClick={fetchTransactions}
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>

                    </div>


                    {/* Filters */}
                    <div className="transaction-filters">

                        <div className="transaction-search">

                            <Search size={19} />

                            <input
                                type="text"
                                placeholder="Search transactions..."
                                value={search}
                                onChange={e =>
                                    handleFilterChange(() =>
                                        setSearch(e.target.value)
                                    )
                                }
                            />

                        </div>


                        <select
                            value={typeFilter}
                            onChange={e =>
                                handleFilterChange(() =>
                                    setTypeFilter(e.target.value)
                                )
                            }
                        >
                            <option value="ALL">All Transactions</option>
                            <option value="DEPOSIT">Deposits</option>
                            <option value="WITHDRAWAL">Withdrawals</option>
                            <option value="TRANSFER_IN">Transfer In</option>
                            <option value="TRANSFER_OUT">Transfer Out</option>
                        </select>


                        <input
                            type="date"
                            value={dateFrom}
                            onChange={e =>
                                handleFilterChange(() =>
                                    setDateFrom(e.target.value)
                                )
                            }
                        />


                        <input
                            type="date"
                            value={dateTo}
                            onChange={e =>
                                handleFilterChange(() =>
                                    setDateTo(e.target.value)
                                )
                            }
                        />

                    </div>


                    {/* Transaction Table */}
                    <div className="transaction-table-container">

                        {loading ? (

                            <p className="table-message">
                                Loading transactions...
                            </p>

                        ) : error ? (

                            <p className="error-message">
                                {error}
                            </p>

                        ) : transactions.length === 0 ? (

                            <div className="empty-state">
                                <Receipt size={40} />

                                <h3>No transactions found</h3>

                                <p>
                                    Try changing your filters or make a transaction.
                                </p>
                            </div>

                        ) : (

                            <table className="transaction-table">

                                <thead>
                                    <tr>
                                        <th>Transaction</th>
                                        <th>Description</th>
                                        <th>Reference</th>
                                        <th>Date</th>
                                        <th>Amount</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {transactions.map(transaction => {

                                        const credit =
                                            isCredit(transaction.type);

                                        return (

                                            <tr key={transaction.id}>

                                                <td>
                                                    <div className="table-transaction-type">

                                                        <div className={`transaction-icon ${credit ? "credit" : "debit"}`}>

                                                            {credit
                                                                ? <ArrowDownLeft size={18} />
                                                                : <ArrowUpRight size={18} />
                                                            }

                                                        </div>

                                                        <span>
                                                            {transaction.type?.replaceAll("_", " ")}
                                                        </span>

                                                    </div>
                                                </td>

                                                <td>
                                                    {transaction.description || "-"}
                                                </td>

                                                <td>
                                                    {transaction.referenceNumber || "-"}
                                                </td>

                                                <td>
                                                    {transaction.transactionDate
                                                        ? new Date(
                                                            transaction.transactionDate
                                                        ).toLocaleString("en-IN")
                                                        : "-"
                                                    }
                                                </td>

                                                <td>
                                                    <strong className={
                                                        credit
                                                            ? "credit-text"
                                                            : "debit-text"
                                                    }>
                                                        {credit ? "+" : "-"}
                                                        {formatCurrency(transaction.amount)}
                                                    </strong>
                                                </td>

                                            </tr>

                                        );

                                    })}

                                </tbody>

                            </table>

                        )}

                    </div>


                    {/* Pagination */}
                    {!loading && !error && totalPages > 0 && (

                        <div className="pagination">

                            <button
                                disabled={page === 0}
                                onClick={() => setPage(previous => previous - 1)}
                            >
                                Previous
                            </button>

                            <span>
                                Page {page + 1} of {totalPages}
                            </span>

                            <button
                                disabled={page >= totalPages - 1}
                                onClick={() => setPage(previous => previous + 1)}
                            >
                                Next
                            </button>

                        </div>

                    )}

                </section>

            </main>

        </div>

    );

}

export default Transactions;
