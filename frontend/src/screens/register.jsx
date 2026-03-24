import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserContext } from "../context/user.context.jsx";
import axios from "../config/axios.js";

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  function submitHandler(e) {
    e.preventDefault();

    axios
      .post("/users/register", {
        email,
        password,
      })
      .then((res) => {
        localStorage.setItem("token", res.data.token);
        setUser(res.data.user);
        navigate("/home");
      })
      .catch((err) => {
        console.log(err.response?.data);
      });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f1a]">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f1525] p-8 shadow-2xl">

        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-white">
            Create your account
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Enter your credentials to continue
          </p>
        </div>

        {/* Form */}
        <form onSubmit={submitHandler} className="space-y-5">

          {/* Email */}
          <div>
            <label className="block text-xs uppercase tracking-wide text-gray-400 mb-2">
              Email
            </label>
            <input
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="name@company.com"
              className="w-full rounded-lg bg-[#0b1020] border border-white/10
              px-4 py-3 text-sm text-white placeholder-gray-500
              focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30
              outline-none transition"
            />
          </div>

          {/* Password with Eye */}
          <div>
            <label className="block text-xs uppercase tracking-wide text-gray-400 mb-2">
              Password
            </label>

            <div className="relative">
              <input
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="w-full rounded-lg bg-[#0b1020] border border-white/10
                px-4 py-3 pr-12 text-sm text-white placeholder-gray-500
                focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30
                outline-none transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2
                text-gray-400 hover:text-white transition"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 py-3 text-sm font-medium
            hover:bg-indigo-500 active:bg-indigo-700 transition shadow-lg"
          >
            Create New User
          </button>
        </form>

        {/* Login link */}
        <p className="mt-6 text-center text-sm text-gray-400">
          Have an account?{" "}
          <Link
            to="/login"
            className="text-indigo-400 hover:text-indigo-300 font-medium"
          >
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Register;
