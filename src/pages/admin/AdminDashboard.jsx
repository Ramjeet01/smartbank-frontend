import { useEffect, useState } from "react";
import {
    Users,
    Wallet,
    CreditCard,
    ArrowLeftRight,
    TrendingUp,
    TrendingDown
} from "lucide-react";

import { getAdminDashboardStats } from "../../services/adminService";

function AdminDashboard() {

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            const data = await getAdminDashboardStats();
            setStats(data);
            setError("");
        } catch (error) {
            console.error("Admin dashboard error:", error);
            setError(
                error.response?.data?.message ||
                "Unable to load admin dashboard statistics."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount || 0);
    };

    const dashboardCards = [
        {
            title: "Total Customers",
            value: stats?.totalCustomers ?? 0,
            icon: Users,
            color: "#2563eb"
        },
        {
            title: "Total Accounts",
            value: stats?.totalAccounts ?? 0,
            icon: Wallet,
            color: "#7c3aed"
        },
        {
            title: "Active Accounts",
            value: stats?.activeAccounts ?? 0,
            icon: CreditCard,
            color: "#059669"
        },
        {
            title: "Total Transactions",
            value: stats?.totalTransactions ?? 0,
            icon: ArrowLeftRight,
            color: "#d97706"
        }
    ];

    if (loading) {
        return <div className="admin-loading">Loading admin dashboard...</div>;
    }

    if (error) {
        return (
            <div className="admin-error">
                <p>{error}</p>
                <button onClick={fetchDashboardStats}>Try Again</button>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">

            <div className="admin-dashboard-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Overview of SmartBank operations</p>
                </div>

                <button onClick={fetchDashboardStats}>
                    Refresh
                </button>
            </div>

            <div className="admin-stats-grid">
                {dashboardCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="admin-stat-card" key={card.title}>
                            <div>
                                <p>{card.title}</p>
                                <h2>{card.value}</h2>
                            </div>

                            <div
                                className="admin-stat-icon"
                                style={{ color: card.color }}
                            >
                                <Icon size={27} />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="admin-financial-grid">

                <div className="admin-financial-card">
                    <div className="admin-financial-icon">
                        <Wallet size={24} />
                    </div>
                    <p>Total Bank Balance</p>
                    <h2>{formatCurrency(stats.totalBalance)}</h2>
                </div>

                <div className="admin-financial-card">
                    <div className="admin-financial-icon deposit">
                        <TrendingUp size={24} />
                    </div>
                    <p>Total Deposits</p>
                    <h2>{formatCurrency(stats.totalDeposits)}</h2>
                </div>

                <div className="admin-financial-card">
                    <div className="admin-financial-icon withdrawal">
                        <TrendingDown size={24} />
                    </div>
                    <p>Total Withdrawals</p>
                    <h2>{formatCurrency(stats.totalWithdrawals)}</h2>
                </div>

            </div>

        </div>
    );
}

export default AdminDashboard;