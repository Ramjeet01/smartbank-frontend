import { useEffect, useState } from "react";
import {
    Wallet,
    Landmark,
    TrendingUp,
    TrendingDown,
    ArrowUpRight,
    ArrowDownLeft,
    RefreshCw,
    Activity
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import api from "../services/api";
import { getDashboardSummary } from "../services/dashboardService";
import { getTransactionHistory } from "../services/transactionService";
import MonthlyAnalyticsChart from "../components/MonthlyAnalyticsChart";

const currency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(Number(amount || 0));

function Dashboard() {

    const [summary, setSummary] = useState(null);
    const [accounts, setAccounts] = useState([]);
    const [transactions, setTransactions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [summaryData, accountResponse] = await Promise.all([
                getDashboardSummary(),
                api.get("/api/accounts/me")
            ]);

            const accountData = accountResponse.data;

            setSummary(summaryData);
            setAccounts(accountData);

            const historyResponses = await Promise.all(
                accountData.map(account =>
                    getTransactionHistory(account.id)
                )
            );

            const allTransactions = historyResponses.flatMap(response =>
                Array.isArray(response)
                    ? response
                    : response.content || []
            );

            allTransactions.sort(
                (a, b) =>
                    new Date(b.transactionDate) -
                    new Date(a.transactionDate)
            );

            setTransactions(allTransactions.slice(0, 5));

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const summaryCards = [
        {
            title: "Total Balance",
            value: currency(summary?.totalBalance),
            icon: <Wallet size={24} />,
            color: "blue"
        },
        {
            title: "Total Accounts",
            value: summary?.totalAccounts ?? 0,
            icon: <Landmark size={24} />,
            color: "purple"
        },
        {
            title: "Total Deposits",
            value: currency(summary?.totalDeposits),
            icon: <TrendingUp size={24} />,
            color: "green"
        },
        {
            title: "Total Withdrawals",
            value: currency(summary?.totalWithdrawals),
            icon: <TrendingDown size={24} />,
            color: "orange"
        },
        {
            title: "Transfers Sent",
            value: currency(summary?.transfersSent),
            icon: <ArrowUpRight size={24} />,
            color: "red"
        },
        {
            title: "Transfers Received",
            value: currency(summary?.transfersReceived),
            icon: <ArrowDownLeft size={24} />,
            color: "green"
        }
    ];

    if (loading) {
        return <div className="loading">Loading dashboard...</div>;
    }

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <div className="main-content">

                <Navbar />

                <div className="dashboard-page">

                    <div className="dashboard-heading">
                        <div>
                            <h1>Dashboard</h1>
                            <p>Welcome to your SmartBank financial overview.</p>
                        </div>

                        <button
                            className="dashboard-refresh-btn"
                            onClick={fetchDashboardData}
                            disabled={loading}
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>
                    </div>

                    {error && (
                        <div className="profile-error">
                            {error}
                        </div>
                    )}

                    {summary && (
                        <>
                            <div className="summary-grid">

                                {summaryCards.map((card, index) => (
                                    <div
                                        className="summary-card"
                                        key={index}
                                    >
                                        <div className={`summary-icon ${card.color}`}>
                                            {card.icon}
                                        </div>

                                        <div>
                                            <p>{card.title}</p>
                                            <h2>{card.value}</h2>
                                        </div>
                                    </div>
                                ))}

                            </div>

                            <MonthlyAnalyticsChart />

                            <div className="dashboard-section">
                                <div className="section-heading">
                                    <h2>Account Overview</h2>
                                    <span>
                                        {summary.activeAccounts ?? 0} Active Accounts
                                    </span>
                                </div>

                                {accounts.length === 0 ? (
                                    <p>No bank accounts found.</p>
                                ) : (
                                    <div className="account-grid">

                                        {accounts.map(account => (
                                            <div
                                                className="account-card"
                                                key={account.id}
                                            >
                                                <div className="account-card-top">
                                                    <Landmark size={23} />
                                                    <span>{account.accountType}</span>
                                                </div>

                                                <p>Account Number</p>

                                                <strong>
                                                    {account.accountNumber}
                                                </strong>

                                                <h2>
                                                    {currency(account.balance)}
                                                </h2>

                                                <span className="account-status">
                                                    {account.status}
                                                </span>
                                            </div>
                                        ))}

                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    <div className="dashboard-section">

                        <div className="section-heading">
                            <h2>Recent Transactions</h2>
                            <Activity size={21} />
                        </div>

                        {transactions.length === 0 ? (
                            <p>No transactions available.</p>
                        ) : (
                            <div className="transaction-table-wrapper">

                                <table className="transaction-table">
                                    <thead>
                                        <tr>
                                            <th>Type</th>
                                            <th>Description</th>
                                            <th>Date</th>
                                            <th>Amount</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {transactions.map(transaction => {

                                            const isCredit = [
                                                "DEPOSIT",
                                                "TRANSFER_IN"
                                            ].includes(transaction.transactionType ||
                                                transaction.type);

                                            return (
                                                <tr key={transaction.id}>
                                                    <td>
                                                        {transaction.transactionType ||
                                                            transaction.type}
                                                    </td>

                                                    <td>
                                                        {transaction.description || "-"}
                                                    </td>

                                                    <td>
                                                        {transaction.transactionDate
                                                            ? new Date(transaction.transactionDate)
                                                                .toLocaleDateString("en-IN")
                                                            : "-"}
                                                    </td>

                                                    <td className={
                                                        isCredit
                                                            ? "credit-amount"
                                                            : "debit-amount"
                                                    }>
                                                        {isCredit ? "+" : "-"}
                                                        {currency(transaction.amount)}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>

                            </div>
                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Dashboard;