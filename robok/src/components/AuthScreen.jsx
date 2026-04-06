const AuthScreen = ({
  mode,
  form,
  loading,
  message,
  onModeChange,
  onChange,
  onSubmit,
}) => {
  return (
    <div className="auth-shell">
      <div className="auth-backdrop auth-backdrop-left" />
      <div className="auth-backdrop auth-backdrop-right" />

      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark">R</span>
          <span className="brand-word">OBOK</span>
        </div>

        <div className="auth-copy">
          <span className="auth-kicker">Secure Access</span>
          <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p>
            {mode === "login"
              ? "Log in to access the AI website you built."
              : "Register with your email and password, then unlock the website."}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => onModeChange("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => onModeChange("register")}
          >
            Register
          </button>
        </div>

        <form className="auth-form" onSubmit={onSubmit}>
          <label>
            <span>Email</span>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={onChange}
              required
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={onChange}
              required
            />
          </label>

          {mode === "register" && (
            <label>
              <span>Repeat Password</span>
              <input
                type="password"
                name="repeatPassword"
                placeholder="Repeat your password"
                value={form.repeatPassword}
                onChange={onChange}
                required
              />
            </label>
          )}

          {message && (
            <div className={`auth-message ${message.type}`}>{message.text}</div>
          )}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Login"
                : "Register"}
          </button>
        </form>

      </div>
    </div>
  );
};

export default AuthScreen;
