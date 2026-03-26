import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../config/axios.js";
import { useUser } from "../context/user.context.jsx";

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetSubmitting, setResetSubmitting] = useState(false);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__baatchitToastTimer);
    window.__baatchitToastTimer = window.setTimeout(() => setToast(""), 2500);
  };

  const submitHandler = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await axios.post("/users/login", { email, password });
      localStorage.setItem("token", response.data.token);
      setUser(response.data.user);
      navigate("/home");
    } catch (requestError) {
      const apiMessage = requestError.response?.data?.error || "Unable to sign in right now";
      setError(apiMessage);
      showToast(apiMessage === "Invalid credentials" ? "Wrong password hai" : apiMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const resetPasswordHandler = async (event) => {
    event.preventDefault();
    setResetSubmitting(true);
    setError("");

    try {
      const response = await axios.post("/users/reset-password", {
        email: resetEmail,
        newPassword: resetPassword,
      });
      showToast(response.data.message);
      setIsResetOpen(false);
      setResetPassword("");
    } catch (requestError) {
      const apiMessage = requestError.response?.data?.error || "Unable to reset password right now";
      setError(apiMessage);
      showToast(apiMessage);
    } finally {
      setResetSubmitting(false);
    }
  };

  return (
    <main className="auth-shell">
      {toast ? <div className="auth-toast">{toast}</div> : null}
      <section className="auth-panel">
        <p className="auth-kicker">BAATCHIT</p>
        <h1 className="auth-title">Sign in to your private lobby</h1>
        <p className="auth-copy">
          Your email is used only for secure access. Other people inside rooms will
          only see anonymous aliases.
        </p>

        <form className="auth-form" onSubmit={submitHandler}>
          <label className="auth-label">
            Email
            <input
              className="auth-input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="auth-label">
            Password
            <div className="relative">
              <input
                className="auth-input pr-14"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 4 characters"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-lg transition hover:scale-110"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "🐵"}
              </button>
            </div>
          </label>

          {error ? <p className="auth-error">{error}</p> : null}

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <button
          type="button"
          className="mt-4 text-sm text-cyan-300 transition hover:text-cyan-200"
          onClick={() => {
            setResetEmail(email);
            setIsResetOpen(true);
          }}
        >
          Forgot password?
        </button>

        <p className="auth-footer">
          New here? <Link to="/register">Create your secure account</Link>
        </p>
      </section>

      {isResetOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="auth-panel w-full max-w-md">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-white">Reset Password</h2>
              <button
                type="button"
                className="rounded-full border border-white/10 p-2 text-white transition hover:bg-white/10"
                onClick={() => setIsResetOpen(false)}
              >
                <i className="ri-close-line" />
              </button>
            </div>

            <form className="auth-form" onSubmit={resetPasswordHandler}>
              <label className="auth-label">
                Email
                <input
                  className="auth-input"
                  type="email"
                  value={resetEmail}
                  onChange={(event) => setResetEmail(event.target.value)}
                  required
                />
              </label>

              <label className="auth-label">
                New Password
                <input
                  className="auth-input"
                  type="password"
                  value={resetPassword}
                  onChange={(event) => setResetPassword(event.target.value)}
                  placeholder="Minimum 4 characters"
                  required
                />
              </label>

              <div className="hero-actions">
                <button type="button" className="ghost-button" onClick={() => setIsResetOpen(false)}>
                  Cancel
                </button>
                <button className="primary-button" type="submit" disabled={resetSubmitting}>
                  {resetSubmitting ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
};

export default Login;
