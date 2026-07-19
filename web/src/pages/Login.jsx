import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signin } from "../api/auth";
import { readObject } from "../api/client";
import { saveSession } from "../state/session";
import { useToast } from "../components/Toast";
import { Field } from "../components/Field";
import { Button } from "../components/Button";
import { BrandMark } from "../components/Icons";
import { RouteMap } from "../components/RouteMap";

export function Login() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.email || !form.password) {
      showError("Please enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      const data = await signin(form);
      const result = readObject(data);
      if (!result.token) {
        throw new Error("The email or password is not correct.");
      }
      saveSession(result.token, { id: result.id, name: result.name, email: result.email });
      showSuccess("Signed in.");
      navigate("/app");
    } catch (error) {
      showError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-brand"><BrandMark /> BorderPilot</div>
        <div className="auth-route"><RouteMap legend={false} /></div>
        <h1 className="auth-title">Sign in</h1>
        <p className="auth-sub">Welcome back. Pick up where you left off.</p>
        <form onSubmit={handleSubmit}>
          <Field label="Email">
            <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
          </Field>
          <Field label="Password">
            <input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} />
          </Field>
          <Button type="submit" disabled={busy}>{busy ? "Signing in" : "Sign in"}</Button>
        </form>
        <p className="auth-switch">New here? <Link to="/signup">Create an account</Link></p>
      </div>
    </div>
  );
}
