import { Landmark } from "lucide-react";

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-container">

      <div className="auth-card">

        <div className="auth-logo">
          <Landmark size={32} />
          <h2>SmartBank</h2>
        </div>

        <div className="auth-heading">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        {children}

      </div>

    </div>
  );
}

export default AuthLayout;