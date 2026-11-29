import { useState } from "react";
import { Lock, LogIn, Mail, User, UserPlus } from "lucide-react";
import { loginUser, registerUser, setStoredToken } from "../services/api";

function AuthModal({ isOpen, initialMode = "login", onClose, onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response =
        mode === "register"
          ? await registerUser({ name, email, password })
          : await loginUser({ email, password });

      setStoredToken(response.token);
      onAuthSuccess(response.user);
      onClose();
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAdmin = () => {
    setMode("login");
    setEmail("admin@armuseum.local");
    setPassword("Admin@123");
    setError("");
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          aria-label="Close authentication modal"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => switchMode("login")}
          >
            <LogIn size={15} /> Sign In
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => switchMode("register")}
          >
            <UserPlus size={15} /> Register
          </button>
        </div>

        <h2 id="auth-modal-title">
          {mode === "register"
            ? "Create Visitor Account"
            : "Sign In to AR Museum"}
        </h2>
        <p className="auth-subtitle">
          {mode === "register"
            ? "Save favorite artifacts and personalize your museum tour."
            : "Access your saved exhibits or sign in as curator admin."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label>
              <span>Full Name</span>
              <div className="auth-input-wrap">
                <User size={16} />
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </label>
          )}

          <label>
            <span>Email Address</span>
            <div className="auth-input-wrap">
              <Mail size={16} />
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>

          <label>
            <span>Password</span>
            <div className="auth-input-wrap">
              <Lock size={16} />
              <input
                type="password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "register"
              ? "Create Account"
              : "Sign In"}
          </button>
        </form>

        <div className="auth-demo-box">
          <span>Curator Admin Demo:</span>
          <button type="button" onClick={fillDemoAdmin}>
            Fill Admin Credentials
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;
