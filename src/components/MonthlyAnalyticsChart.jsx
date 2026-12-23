
import { useEffect, useState } from "react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";

import { getMonthlyAnalytics } from "../services/analyticsService";
function MonthlyAnalyticsChart() {

    const [analytics, setAnalytics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getMonthlyAnalytics();

            setAnalytics(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load monthly analytics."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (value) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(value);

    if (loading) {
        return (
            <div className="analytics-card">
                <h3>Monthly Financial Analytics</h3>
                <p>Loading analytics...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="analytics-card">
                <h3>Monthly Financial Analytics</h3>
                <p className="error-message">{error}</p>
                <button onClick={fetchAnalytics}>
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="analytics-card">

            <div className="analytics-header">
                <div>
                    <h3>Monthly Financial Analytics</h3>
                    <p>Deposits vs Withdrawals</p>
                </div>
            </div>

            <div className="analytics-chart">

                <ResponsiveContainer width="100%" height="100%">

                    <BarChart
                        data={analytics}
                        margin={{
                            top: 20,
                            right: 20,
                            left: 10,
                            bottom: 5
                        }}
                    >

                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="monthLabel"
                            axisLine={false}
                            tickLine={false}
                        />

                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(value) =>
                                `₹${value >= 1000
                                    ? `${value / 1000}k`
                                    : value}`
                            }
                        />

                        <Tooltip
                            formatter={(value) =>
                                formatCurrency(value)
                            }
                        />

                        <Legend />

                        <Bar
                            dataKey="deposits"
                            name="Deposits"
                            fill="#16a34a"
                            radius={[5, 5, 0, 0]}
                        />

                        <Bar
                            dataKey="withdrawals"
                            name="Withdrawals"
                            fill="#ef4444"
                            radius={[5, 5, 0, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>

            </div>

        </div>
    );
}

export default MonthlyAnalyticsChart;
