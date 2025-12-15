import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../core/firebase/firebase.js";
import { useAuth } from "../core/auth/AuthProvider.jsx";

const styleOptions = ["Adventure", "Relaxation", "Food", "Culture", "Nature", "Nightlife"];
const budgetOptions = ["Value", "Balanced", "Premium"];
const paceOptions = ["Slow", "Balanced", "Packed"];
const climateOptions = ["Warm", "Cold", "Mixed"];
const socialOptions = ["Group", "Solo", "Mix"];
const accommodationOptions = ["Shared", "Semi-private", "Private"];

export default function OnboardingScreen() {
    const { user, profile } = useAuth();
    const nav = useNavigate();

    const [styles, setStyles] = useState(profile?.preferences?.styles || ["Adventure"]);
    const [budgetVibe, setBudgetVibe] = useState(profile?.preferences?.budgetVibe || "Balanced");
    const [pace, setPace] = useState(profile?.preferences?.pace || "Balanced");
    const [climate, setClimate] = useState(profile?.preferences?.climate || ["Mixed"]);
    const [social, setSocial] = useState(profile?.preferences?.social || "Mix");
    const [accommodation, setAccommodation] = useState(profile?.preferences?.accommodationPreference || "Semi-private");

    const chip = (list, value, setList) => {
        const exists = list.includes(value);
        if (exists) setList(list.filter((x) => x !== value));
        else setList([...list, value]);
    };

    const canSave = useMemo(() => styles.length > 0 && climate.length > 0, [styles, climate]);

    async function save() {
        if (!user || !canSave) return;
        await setDoc(
            doc(db, "users", user.uid),
            {
                preferences: {
                    styles: styles.map((s) => s.toLowerCase()),
                    budgetVibe: budgetVibe.toLowerCase(),
                    pace: pace.toLowerCase(),
                    climate: climate.map((c) => c.toLowerCase()),
                    social: social.toLowerCase(),
                    accommodationPreference: accommodation.toLowerCase(),
                },
                onboardingCompleted: true,
                updatedAt: serverTimestamp(),
            },
            { merge: true }
        );
        nav("/", { replace: true });
    }

    return (
        <div className="page">
            <header className="topbar">
                <button className="iconBtn" onClick={() => nav(-1)} aria-label="Back">
                    ←
                </button>
                <h1 className="topTitle">Preferences</h1>
            </header>

            <div className="stack">
                <div className="card">
                    <h2 className="cursive">Tell us what you love</h2>
                    <p className="muted">We’ll curate your monthly trip automatically — no planning required.</p>
                </div>

                <Section title="Travel style">
                    <div className="chips">
                        {styleOptions.map((s) => (
                            <button key={s} className={"chip" + (styles.includes(s) ? " on" : "")} onClick={() => chip(styles, s, setStyles)}>
                                {s}
                            </button>
                        ))}
                    </div>
                </Section>

                <Section title="Budget vibe">
                    <div className="chips">
                        {budgetOptions.map((s) => (
                            <button key={s} className={"chip" + (budgetVibe === s ? " on" : "")} onClick={() => setBudgetVibe(s)}>
                                {s}
                            </button>
                        ))}
                    </div>
                </Section>

                <Section title="Pace">
                    <div className="chips">
                        {paceOptions.map((s) => (
                            <button key={s} className={"chip" + (pace === s ? " on" : "")} onClick={() => setPace(s)}>
                                {s}
                            </button>
                        ))}
                    </div>
                </Section>

                <Section title="Climate">
                    <div className="chips">
                        {climateOptions.map((s) => (
                            <button key={s} className={"chip" + (climate.includes(s) ? " on" : "")} onClick={() => chip(climate, s, setClimate)}>
                                {s}
                            </button>
                        ))}
                    </div>
                </Section>

                <Section title="Social mode">
                    <div className="chips">
                        {socialOptions.map((s) => (
                            <button key={s} className={"chip" + (social === s ? " on" : "")} onClick={() => setSocial(s)}>
                                {s}
                            </button>
                        ))}
                    </div>
                </Section>

                <Section title="Accommodation preference">
                    <div className="chips">
                        {accommodationOptions.map((s) => (
                            <button key={s} className={"chip" + (accommodation === s ? " on" : "")} onClick={() => setAccommodation(s)}>
                                {s}
                            </button>
                        ))}
                    </div>
                </Section>

                <button className="btnPrimary" disabled={!canSave} onClick={save}>
                    Save preferences
                </button>
            </div>
        </div>
    );
}

function Section({ title, children }) {
    return (
        <div className="card">
            <div className="sectionTitle">{title}</div>
            {children}
        </div>
    );
}
