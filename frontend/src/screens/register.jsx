import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../config/axios.js";
import { useUser } from "../context/user.context.jsx";

const Register = () => {
  const navigate = useNavigate();
  const { setUser } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submitHandler = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await axios.post("/users/register", { email, password });
      localStorage.setItem("token", response.data.token);
      setUser(response.data.user);
      navigate("/home");
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to create account right now");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <p className="auth-kicker">BAATCHIT</p>
        <h1 className="auth-title">Create a privacy-first account</h1>
        <p className="auth-copy">
          We keep authentication separate from your room identity so your real email
          never appears in chat.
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
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
};

export default Register;
