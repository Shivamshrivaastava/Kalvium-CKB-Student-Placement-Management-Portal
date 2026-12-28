import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, ArrowRight } from "lucide-react";
export default function Login() {
  const { login, error, firebaseConfigured } = useAuth();
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");
  const submit = async () => {
    try {
      setBusy(true);
      setLocalError("");
      await login();
    } catch (e) {
      setLocalError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="brand login-brand">
          <div className="brand-mark">K</div>
          <div>
            <b>KALVIUM</b>
            <small>CKB STAFF PORTAL</small>
          </div>
        </div>
        <div className="login-kicker">CHITKARA UNIVERSITY · BADDI</div>
        <h1>
          One workspace.
          <br />
          <em>Every student journey.</em>
        </h1>
        <p>
          Secure access for approved academic mentors, campus managers and
          placement coordinators.
        </p>
        <button
          className="primary login-button"
          onClick={submit}
          disabled={busy || !firebaseConfigured}
        >
          {busy ? "Connecting…" : "Continue with Google"}{" "}
          <ArrowRight size={17} />
        </button>
        {!firebaseConfigured && (
          <div className="alert">
            Firebase client configuration is not set. Add the VITE_FIREBASE_*
            values in the deployment environment.
          </div>
        )}
        {(localError || error) && (
          <div className="alert">{localError || error}</div>
        )}
        <div className="secure">
          <ShieldCheck size={16} /> Access is limited to approved staff accounts
        </div>
      </div>
      <div className="login-footer">
        KALVIUM <span>·</span> PRIVATE STAFF WORKSPACE
      </div>
    </div>
  );
}
