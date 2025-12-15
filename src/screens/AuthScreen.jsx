import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../core/firebase/firebase.js";

export default function AuthScreen() {
    const [mode, setMode] = useState("login");
    const [email, setEmail] = useState("");
    const [pass, setPass] = useState("");
    const [err, setErr] = useState("");
    const nav = useNavigate();
    const loc = useLocation();

    async function submit(e) {
        e.preventDefault();
        setErr("");
        try {
            if (mode === "signup") {
                await createUserWithEmailAndPassword(auth, email, pass);
            } else {
                await signInWithEmailAndPassword(auth, email, pass);
            }
            nav(loc.state?.from || "/", { replace: true });
        } catch (e2) {
            setErr(e2.message || "Auth error");
        }
    }

    return (
        <div className="page">
            <header className="topbar">
                <h1 className="brandTitle">Trip of the Month</h1>
            </header>

            <div className="card">
                <h2 className="cursive">Welcome back</h2>
                <p className="muted">Sign in to access your curated monthly trip.</p>

                <form onSubmit={submit} className="form">
                    <label className="label">Email</label>
                    <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />

                    <label className="label">Password</label>
                    <input className="input" value={pass} onChange={(e) => setPass(e.target.value)} type="password" required />

                    {err && <div className="error">{err}</div>}

                    <button className="btnPrimary" type="submit">
                        {mode === "signup" ? "Create account" : "Sign in"}
                    </button>

                    <button
                        className="btnGhost"
                        type="button"
                        onClick={() => setMode((m) => (m === "login" ? "signup" : "login"))}
                    >
                        {mode === "login" ? "New here? Create an account" : "Already have an account? Sign in"}
                    </button>
                </form>
            </div>
        </div>
    );
}
