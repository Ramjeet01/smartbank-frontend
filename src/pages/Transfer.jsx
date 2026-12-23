
import { useEffect, useState } from "react";

import {
    ArrowLeftRight,
    Wallet,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import api from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function Transfer() {

    const [accounts, setAccounts] = useState([]);

    const [formData, setFormData] = useState({
        senderAccountId: "",
        receiverAccountNumber: "",
        amount: "",
        description: ""
    });

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(Number(amount || 0));


    // Fetch user's accounts
    useEffect(() => {

        async function fetchAccounts() {

            try {

                const response = await api.get("/api/accounts/me");

                const accountList = Array.isArray(response.data)
                    ? response.data
                    : [];

                setAccounts(accountList);

                if (accountList.length > 0) {
                    setFormData(previous => ({
                        ...previous,
                        senderAccountId: String(accountList[0].id)
                    }));
                }

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    "Unable to load your accounts."
                );

            } finally {

                setLoading(false);

            }
        }

        fetchAccounts();

    }, []);


    // Handle input changes
    function handleChange(event) {

        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setSuccess("");

    }


    // Selected source account
    const selectedAccount = accounts.find(
        account => String(account.id) === formData.senderAccountId
    );


    // Submit transfer
    async function handleTransfer(event) {

        event.preventDefault();

        setError("");
        setSuccess("");

        const amount = Number(formData.amount);

        if (!formData.senderAccountId) {
            setError("Please select a source account.");
            return;
        }

        if (!formData.receiverAccountNumber.trim()) {
            setError("Please enter receiver account number.");
            return;
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            setError("Please enter a valid transfer amount.");
            return;
        }

        if (
            selectedAccount &&
            amount > Number(selectedAccount.balance)
        ) {
            setError("Insufficient account balance.");
            return;
        }

        try {

            setSubmitting(true);

            const requestData = {
                senderAccountId: Number(formData.senderAccountId),
                receiverAccountNumber:
                    formData.receiverAccountNumber.trim(),
                amount: amount,
                description: formData.description.trim()
            };

            await api.post(
                "/api/transactions/transfer",
                requestData
            );

            setSuccess("Money transferred successfully!");

            setFormData(previous => ({
                ...previous,
                receiverAccountNumber: "",
                amount: "",
                description: ""
            }));

            // Refresh account balances
            const response = await api.get("/api/accounts/me");

            setAccounts(response.data);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Transfer failed. Please try again."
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

                    <h1>Money Transfer</h1>

                    <p className="dashboard-subtitle">
                        Transfer money securely to another SmartBank account.
                    </p>


                    {loading ? (

                        <p>Loading your accounts...</p>

                    ) : (

                        <div className="transfer-page">

                            <div className="transfer-card">

                                <div className="transfer-card-heading">

                                    <div className="transfer-icon">
                                        <ArrowLeftRight size={25} />
                                    </div>

                                    <div>
                                        <h2>Send Money</h2>
                                        <p>Enter the transfer details below.</p>
                                    </div>

                                </div>


                                {error && (

                                    <div className="transfer-alert error-alert">
                                        <AlertCircle size={19} />
                                        {error}
                                    </div>

                                )}


                                {success && (

                                    <div className="transfer-alert success-alert">
                                        <CheckCircle size={19} />
                                        {success}
                                    </div>

                                )}


                                {accounts.length === 0 ? (

                                    <div className="empty-state">
                                        <Wallet size={35} />
                                        <h3>No bank account found</h3>
                                        <p>
                                            Open an account before making a transfer.
                                        </p>
                                    </div>

                                ) : (

                                    <form onSubmit={handleTransfer}>

                                        {/* Source Account */}
                                        <div className="transfer-field">

                                            <label>From Account</label>

                                            <select
                                                name="senderAccountId"
                                                value={formData.senderAccountId}
                                                onChange={handleChange}
                                                required
                                            >

                                                {accounts.map(account => (

                                                    <option
                                                        key={account.id}
                                                        value={account.id}
                                                    >
                                                        {account.accountType} -
                                                        {" "}
                                                        {account.accountNumber}
                                                    </option>

                                                ))}

                                            </select>

                                            {selectedAccount && (

                                                <small>
                                                    Available balance:{" "}
                                                    {formatCurrency(
                                                        selectedAccount.balance
                                                    )}
                                                </small>

                                            )}

                                        </div>


                                        {/* Receiver Account */}
                                        <div className="transfer-field">

                                            <label>Receiver Account Number</label>

                                            <input
                                                type="text"
                                                name="receiverAccountNumber"
                                                placeholder="Enter receiver account number"
                                                value={formData.receiverAccountNumber}
                                                onChange={handleChange}
                                                required
                                            />

                                        </div>


                                        {/* Amount */}
                                        <div className="transfer-field">

                                            <label>Transfer Amount (INR)</label>

                                            <input
                                                type="number"
                                                name="amount"
                                                placeholder="Enter amount"
                                                value={formData.amount}
                                                onChange={handleChange}
                                                min="0.01"
                                                step="0.01"
                                                required
                                            />

                                        </div>


                                        {/* Description */}
                                        <div className="transfer-field">

                                            <label>Description (Optional)</label>

                                            <textarea
                                                name="description"
                                                placeholder="What is this transfer for?"
                                                value={formData.description}
                                                onChange={handleChange}
                                                rows="3"
                                            />

                                        </div>


                                        {/* Transfer Summary */}
                                        {formData.amount &&
                                            Number(formData.amount) > 0 && (

                                            <div className="transfer-summary">

                                                <span>Transfer Amount</span>

                                                <strong>
                                                    {formatCurrency(formData.amount)}
                                                </strong>

                                            </div>

                                        )}


                                        <button
                                            type="submit"
                                            className="transfer-submit-button"
                                            disabled={submitting}
                                        >

                                            {submitting
                                                ? "Processing Transfer..."
                                                : "Transfer Money"}

                                        </button>

                                    </form>

                                )}

                            </div>


                            {/* Information Card */}
                            <div className="transfer-info-card">

                                <Wallet size={27} />

                                <h3>Secure Transfers</h3>

                                <p>
                                    Always verify the receiver's account number
                                    before confirming your transaction.
                                </p>

                                <p>
                                    Transfers are processed by the SmartBank
                                    backend with balance validation.
                                </p>

                            </div>

                        </div>

                    )}

                </section>

            </main>

        </div>

    );

}

export default Transfer;
