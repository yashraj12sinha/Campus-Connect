
import { useState } from "react";

import {
  GraduationCap,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

import api from "./services/api";
import "./Auth.css";

export default function AuthPage({
  mode = "login",
  theme = "light",
  onAuthSuccess,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [form, setForm] = useState({
    name: "",
    studentId: "",
    department: "",
    email: "",
    password: "",
  });

  const isRegister = mode === "register";

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (isRegister && form.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      let response;

      if (isRegister) {
        response = await api.post("/auth/register", {
  name: form.name.trim(),
  studentId: form.studentId.trim(),
  department: form.department,
  email: form.email.trim(),
  password: form.password,
});
      } else {
        response = await api.post("/auth/login", {
          email: form.email.trim(),
          password: form.password,
        });
      }

      const { token, user } = response.data;

      // Validate the authentication response
      if (!token || !user) {
        throw new Error("Invalid authentication response from server.");
      }

      setMessage(
        isRegister
          ? "Registration successful!"
          : `Welcome back, ${user.name}!`
      );

      setMessageType("success");

      console.log("Authenticated user:", user);

      // Send user and token to App.jsx
      // App.jsx handles localStorage and dashboard navigation
      if (onAuthSuccess) {
        onAuthSuccess(user, token);
      } else {
        throw new Error("Authentication callback is not configured.");
      }

    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please check your connection and try again.";

      setMessage(errorMessage);
      setMessageType("error");

      console.error("Authentication error:", error);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-page ${theme}`}>
      <div className="auth-topbar">
        <a href="#" className="brand auth-brand">
          <div className="brand-icon">
            <GraduationCap size={24} />
          </div>

          <span>
            Campus<span className="brand-highlight">Connect</span>
          </span>
        </a>

        <a href="#" className="auth-back">
          <ArrowLeft size={16} /> Back to home
        </a>
      </div>

      <main className="auth-main">
        <section className="auth-card">
          <div className="auth-logo">
            <GraduationCap size={29} />
          </div>

          <div className="auth-heading">
            <span className="section-eyebrow">
              {isRegister ? "JOIN YOUR CAMPUS" : "WELCOME BACK"}
            </span>

            <h1>
              {isRegister
                ? "Create your account"
                : "Welcome back."}
            </h1>

            <p>
              {isRegister
                ? "Join your campus community and make every day count."
                : "Log in to stay connected with your campus."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && (
              <>
                <label>Full name</label>

                <div className="auth-input-wrap">
                  <User size={18} />

                  <input
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <label>Student ID</label>

                <div className="auth-input-wrap">
                  <GraduationCap size={18} />

                  <input
                    name="studentId"
                    placeholder="Enter your student ID"
                    value={form.studentId}
                    onChange={handleChange}
                    required
                  />
                </div>

                <label>Department</label>

                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select your department</option>
                  <option value="Computer Science">
                    Computer Science
                  </option>
                  <option value="Information Science">
                    Information Science
                  </option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mechanical">Mechanical</option>
                  <option value="Civil">Civil</option>
                  <option value="Other">Other</option>
                </select>
              </>
            )}

            <label>Email address</label>

            <div className="auth-input-wrap">
              <Mail size={18} />

              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <label>Password</label>

            <div className="auth-input-wrap">
              <Lock size={18} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {!isRegister && (
              <div className="auth-options">
                <label className="remember-option">
                  <input type="checkbox" />
                  Remember me
                </label>

                <span className="forgot-password">
                  Forgot password?
                </span>
              </div>
            )}

            {message && (
              <div
                className={`auth-feedback ${messageType}`}
                role="status"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Log in"}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-switch">
            {isRegister ? (
              <>
                Already have an account?
                <a href="#login"> Log in</a>
              </>
            ) : (
              <>
                New to Campus Connect?
                <a href="#register"> Create an account</a>
              </>
            )}
          </div>

          <p className="auth-terms">
            By continuing, you agree to our Terms of Service and
            Privacy Policy.
          </p>
        </section>

        <div className="auth-side-note">
          <span>YOUR CAMPUS. YOUR COMMUNITY.</span>

          <h2>
            College life,
            <br />
            <span>better connected.</span>
          </h2>

          <p>
            Discover events, meet people, explore clubs and stay updated
            with everything happening around your campus.
          </p>
        </div>
      </main>
    </div>
  );
}
