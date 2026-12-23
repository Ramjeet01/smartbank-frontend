import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import Transfer from "./pages/Transfer";
import Transactions from "./pages/Transactions";
import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";
import Notifications from "./pages/Notifications";

import AdminDashboard from "./pages/admin/AdminDashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminAccounts from "./pages/admin/AdminAccounts";
import AdminTransactions from "./pages/admin/adminTransactions";

function App() {

    return (
        <BrowserRouter>

            <Routes>

                {/* Public routes */}

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Customer routes */}

                <Route element={
                    <ProtectedRoute allowedRoles={["CUSTOMER"]} />
                }>

                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/accounts" element={<Accounts />} />
                    <Route path="/transfer" element={<Transfer />} />
                    <Route path="/transactions" element={<Transactions />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/change-password" element={<ChangePassword />} />
                    <Route path="/notifications" element={<Notifications />} />

                </Route>

                {/* Admin routes */}

                <Route element={
                    <ProtectedRoute allowedRoles={["ADMIN"]} />
                }>

                    <Route element={<AdminLayout />}>

                        <Route
                            path="/admin/dashboard"
                            element={<AdminDashboard />}
                        />
                        <Route
                            path="/admin/customers"
                            element={<AdminCustomers />}
                        />

                        <Route
                            path="/admin/accounts"
                            element={<AdminAccounts />}
                        />

                        <Route
                            path="/admin/transactions"
                            element={<AdminTransactions />}
                        />

                    </Route>

                </Route>

                {/* Default route */}

                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;