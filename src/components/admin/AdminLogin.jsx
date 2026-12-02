import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../../services/api";
import "../../admin.css";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true); setError("");
    try {
      const response = await apiClient.post("/api/auth/login", { email: email.trim(), password });
      if (!response.data?.success) throw new Error("Sign in failed.");
      setPassword("");
      navigate("/admin/dashboard", { replace: true });
    } catch (failure) { setError(failure.response?.data?.message || failure.message || "Unable to sign in."); }
    finally { setLoading(false); }
  };

  return <div className="admin-login"><div className="admin-login__layout"><div className="admin-login__identity"><Link to="/" className="admin-login__back">← Return to portfolio</Link><p className="admin-kicker">Private workspace</p><h1>Manage the work.<br /><em>Keep it yours.</em></h1><p>Edit content, preview a draft, and publish when it is ready.</p></div><div className="admin-login__form-wrap"><p className="admin-kicker">Administrator access</p><h2>Sign in</h2><p>Use the administrator account configured for this portfolio.</p>{error && <div className="admin-alert admin-alert--error" role="alert">{error}</div>}<form onSubmit={submit}><label className="admin-field" htmlFor="admin-email"><span className="admin-field__label">Email</span><input id="admin-email" className="admin-input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label><label className="admin-field" htmlFor="admin-password"><span className="admin-field__label">Password</span><input id="admin-password" className="admin-input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label><button className="admin-primary" type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button></form></div></div></div>;
}
