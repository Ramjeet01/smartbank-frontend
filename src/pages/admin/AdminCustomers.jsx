import { useEffect, useState } from "react";
import {
    Search,
    Users,
    ChevronLeft,
    ChevronRight,
    Mail,
    Phone,
    CalendarDays,
    RefreshCw
} from "lucide-react";

import { getAdminCustomers } from "../../services/adminCustomerService";

function AdminCustomers() {

    const [customers, setCustomers] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);

    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const pageSize = 10;

    useEffect(() => {
        fetchCustomers();
    }, [search, page]);

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAdminCustomers(
                search,
                page,
                pageSize
            );

            setCustomers(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalElements(data.totalElements || 0);

        } catch (error) {
            console.error("Customer fetching error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load customers."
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

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="admin-customers-page">

            {/* Header */}

            <div className="admin-page-header">

                <div>
                    <h1>Customer Management</h1>
                    <p>Manage and monitor registered SmartBank customers.</p>
                </div>

                <button
                    className="admin-refresh-button"
                    onClick={fetchCustomers}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </div>

            {/* Statistics */}

            <div className="customer-summary-card">

                <div className="customer-summary-icon">
                    <Users size={25} />
                </div>

                <div>
                    <p>Total Registered Customers</p>
                    <h2>{totalElements}</h2>
                </div>

            </div>

            {/* Search */}

            <div className="customer-search-card">

                <form
                    className="customer-search-form"
                    onSubmit={handleSearch}
                >

                    <div className="customer-search-input">

                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search by customer name or email..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />

                    </div>

                    <button type="submit">
                        Search
                    </button>

                    <button
                        type="button"
                        className="customer-reset-button"
                        onClick={handleReset}
                    >
                        Reset
                    </button>

                </form>

            </div>

            {/* Customer Table */}

            <div className="customer-table-card">

                <div className="customer-table-header">
                    <h3>Registered Customers</h3>
                    <span>{totalElements} customers</span>
                </div>

                {loading ? (

                    <div className="customer-message">
                        Loading customers...
                    </div>

                ) : error ? (

                    <div className="customer-message error">
                        {error}

                        <button onClick={fetchCustomers}>
                            Try Again
                        </button>
                    </div>

                ) : customers.length === 0 ? (

                    <div className="customer-message">
                        No customers found.
                    </div>

                ) : (

                    <div className="customer-table-wrapper">

                        <table className="admin-customer-table">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Customer</th>
                                    <th>Email</th>
                                    <th>Phone Number</th>
                                    <th>Registration Date</th>
                                </tr>
                            </thead>

                            <tbody>

                                {customers.map((customer) => (

                                    <tr key={customer.id}>

                                        <td>#{customer.id}</td>

                                        <td>
                                            <div className="customer-name-cell">

                                                <div className="customer-avatar">
                                                    {customer.fullName
                                                        ?.charAt(0)
                                                        .toUpperCase()}
                                                </div>

                                                <span>{customer.fullName}</span>

                                            </div>
                                        </td>

                                        <td>
                                            <div className="customer-contact-cell">
                                                <Mail size={15} />
                                                {customer.email}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="customer-contact-cell">
                                                <Phone size={15} />
                                                {customer.phoneNumber || "N/A"}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="customer-contact-cell">
                                                <CalendarDays size={15} />
                                                {formatDate(customer.createdAt)}
                                            </div>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

                {/* Pagination */}

                {!loading && !error && totalElements > 0 && (

                    <div className="customer-pagination">

                        <p>
                            Page {page + 1} of {Math.max(totalPages, 1)}
                        </p>

                        <div>

                            <button
                                disabled={page === 0}
                                onClick={() => setPage((prev) => prev - 1)}
                            >
                                <ChevronLeft size={18} />
                                Previous
                            </button>

                            <button
                                disabled={page >= totalPages - 1}
                                onClick={() => setPage((prev) => prev + 1)}
                            >
                                Next
                                <ChevronRight size={18} />
                            </button>

                        </div>

                    </div>

                )}

            </div>

        </div>
    );
}

export default AdminCustomers;