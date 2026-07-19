import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../api/auth";
import { readObject } from "../api/client";
import { saveSession } from "../state/session";
import { useToast } from "../components/Toast";
import { Field } from "../components/Field";
import { Button } from "../components/Button";
import { originCountry } from "../config";

export function Signup() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    company: "",
    country: originCountry
  });
  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name || !form.email || !form.password) {
      showError("Please fill in name, email and password.");
      return;
    }
    setBusy(true);
    try {
      const data = await signup(form);
      const result = readObject(data);
      if (!result.token) {
        throw new Error("Sign up did not return a login token.");
      }
      saveSession(result.token, { id: result.id, name: result.name, email: result.email });
      showSuccess("Account created. Welcome to BorderPilot.");
      navigate("/");
    } catch (error) {
      showError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Plan cross border shipments without the paperwork guesswork.</p>
        <form onSubmit={handleSubmit}>
          <Field label="Full name">
            <input value={form.name} onChange={(e) => update("name", e.target.value)} />
          </Field>
          <Field label="Email">
            <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
          </Field>
          <Field label="Password">
            <input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} />
          </Field>
          <Field label="Company">
            <input value={form.company} onChange={(e) => update("company", e.target.value)} />
          </Field>
          <Field label="Country">
            <input value={form.country} onChange={(e) => update("country", e.target.value)} />
          </Field>
          <Button type="submit" disabled={busy}>
            {busy ? "Creating account" : "Create account"}
          </Button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
