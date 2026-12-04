import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge, Icon, Logo } from "./Design.jsx";

export default function AuthForm({ register, submit, busy, message }) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <main className="auth-page">
      <div className="auth-brand">
        <Logo />
        <span>TaskMatrix</span>
      </div>
      <div className="auth-panel">
        <div className="auth-copy">
          <Badge tone="indigo">Enterprise workspace</Badge>
          <h1>Turn ambitious plans into focused work.</h1>
          <p>
            One connected place for projects, sprints, and the teams moving them
            forward.
          </p>
          <div className="prototype-note">
            <Icon name="spark" />
            <span>
              <b>Your workspace</b>
              <p>Sign in to view your projects and manage your tasks.</p>
            </span>
          </div>
        </div>
        <div className="auth-card">
          <Logo />
          <h2>{register ? "Create your workspace" : "Welcome back"}</h2>
          <p>
            {register
              ? "Start organizing your team’s work."
              : "Log in to your TaskMatrix workspace."}
          </p>
          <form onSubmit={submit}>
            {register && (
              <label>
                Full name
                <input
                  placeholder="Alex Morgan"
                  name="displayName"
                  autoComplete="name"
                  maxLength={80}
                  required
                />
              </label>
            )}
            <label>
              Work email
              <input
                name="email"
                placeholder="you@company.com"
                type="email"
                autoComplete="email"
                required
              />
            </label>
            <label>
              Password
              <div className="password">
                <input
                  name="password"
                  placeholder="At least 8 characters"
                  type={showPassword ? "text" : "password"}
                  minLength={8}
                  maxLength={72}
                  autoComplete={register ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <Icon name="eye" size={17} />
                </button>
              </div>
            </label>
            <div className="form-row">
              <label className="check" title="Unavailable this sprint">
                <input type="checkbox" disabled /> Remember me
              </label>
              <button
                type="button"
                className="link"
                disabled
                title="Unavailable this sprint"
              >
                Forgot password?
              </button>
            </div>
            {message && <p role="alert">{message}</p>}
            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={busy}
            >
              {register ? "Create account" : "Log in"}
            </button>
          </form>
          <div className="divider">
            <span>or continue with</span>
          </div>
          <button className="btn btn-secondary btn-block" disabled>
            G　Continue with Google · Unavailable
          </button>
          <p className="auth-switch">
            {register ? "Already have an account?" : "New to TaskMatrix?"}{" "}
            <Link to={register ? "/login" : "/register"}>
              {register ? "Log in" : "Create an account"}
            </Link>
          </p>
        </div>
      </div>
      <footer>© TaskMatrix</footer>
    </main>
  );
}
