import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth } from "firebase/auth";
import {
    doc,
    getDoc,
    updateDoc,
    serverTimestamp,
} from "firebase/firestore";
import { db } from "../core/firebase/firebase.js";

/* =========================
   PLANES (según presentación)
========================= */

const PLANS = [
    {
        id: "basic",
        name: "Basic",
        price: 250,
        features: [
            "Shared accommodation",
            "Group activities",
            "One monthly trip",
            "Authentic local experiences",
            "Professional support",
        ],
    },
    {
        id: "adventurer",
        name: "Adventurer",
        price: 270,
        features: [
            "Shared or semi-private accommodation",
            "Group or solo activities",
            "Enhanced local experiences",
            "Priority booking",
        ],
    },
    {
        id: "explorer",
        name: "Explorer",
        price: 290,
        promoPrice: 275,
        badge: "Limited offer",
        featured: true,
        features: [
            "Private or premium accommodation",
            "Premium destinations",
            "Itinerary add-ons",
            "Priority support",
        ],
    },
];

export default function SubscriptionScreen() {
    const nav = useNavigate();
    const auth = getAuth();
    const firebaseUser = auth.currentUser;

    const [userDoc, setUserDoc] = useState(null);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingUser, setLoadingUser] = useState(true);

    /* =========================
       Cargar usuario desde Firestore
    ========================= */

    useEffect(() => {
        if (!firebaseUser) return;

        async function loadUser() {
            try {
                const ref = doc(db, "users", firebaseUser.uid);
                const snap = await getDoc(ref);
                if (snap.exists()) {
                    setUserDoc(snap.data());
                }
            } catch (e) {
                console.error("Error loading user", e);
            } finally {
                setLoadingUser(false);
            }
        }

        loadUser();
    }, [firebaseUser]);

    const currentSubscription = userDoc?.subscription;
    const isActive = currentSubscription?.status === "active";

    const selectedPlanData = useMemo(
        () => PLANS.find((p) => p.id === selectedPlan),
        [selectedPlan]
    );

    /* =========================
       Confirmar suscripción (demo)
    ========================= */

    async function confirmSubscription() {
        if (!firebaseUser || !selectedPlanData) return;

        try {
            setLoading(true);
            await updateDoc(doc(db, "users", firebaseUser.uid), {
                subscription: {
                    status: "active",
                    planId: selectedPlanData.id,
                    price: selectedPlanData.promoPrice || selectedPlanData.price,
                    startedAt: serverTimestamp(),
                },
            });

            nav("/home");
        } catch (e) {
            console.error(e);
            alert("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    if (loadingUser) {
        return (
            <div className="page center">
                <p className="muted">Loading subscription…</p>
            </div>
        );
    }

    /* =========================
       RENDER
    ========================= */

    return (
        <div className="page">
            <header className="topbar">
                <button className="iconBtn" onClick={() => nav(-1)}>←</button>
                <h1 className="topTitle">Subscription</h1>
                <div style={{ width: 40 }} />
            </header>

            <div className="stack">

                {/* BLOQUE EDITORIAL */}
                <section className="card center">
                    <h2 className="cursive">Your monthly trip. Curated for you.</h2>
                    <p className="muted">
                        Tell us how you like to travel.<br />
                        We design your trip.<br />
                        You just pack and go.
                    </p>
                </section>

                {/* QUÉ INCLUYE */}
                <section className="card">
                    <ul className="checklist">
                        <li>One curated trip every month</li>
                        <li>Personalized to your travel preferences</li>
                        <li>Ready-to-go itineraries</li>
                        <li>Authentic local experiences</li>
                        <li>No planning, no comparison, no stress</li>
                    </ul>
                </section>

                {/* ESTADO ACTIVO */}
                {isActive && (
                    <section className="card success">
                        <strong>Subscription active</strong>
                        <div className="muted">
                            Current plan: {currentSubscription.planId}
                        </div>
                        <div className="muted">
                            Your next trip will be curated automatically.
                        </div>
                    </section>
                )}

                {/* PLANES */}
                <section className="stack">
                    {PLANS.map((plan) => {
                        const isSelected = selectedPlan === plan.id;

                        return (
                            <div
                                key={plan.id}
                                className={`planCard ${plan.featured ? "featured" : ""}`}
                            >
                                {plan.badge && <div className="badge">{plan.badge}</div>}

                                <h3>{plan.name}</h3>

                                <div className="price">
                                    {plan.promoPrice ? (
                                        <>
                                            <span className="priceOld">{plan.price} €</span>
                                            <span className="priceNew">{plan.promoPrice} €</span>
                                        </>
                                    ) : (
                                        <span>{plan.price} €</span>
                                    )}
                                </div>

                                <ul>
                                    {plan.features.map((f) => (
                                        <li key={f}>{f}</li>
                                    ))}
                                </ul>

                                <button
                                    className={`btnPrimary ${isSelected ? "outline" : ""}`}
                                    onClick={() => setSelectedPlan(plan.id)}
                                    disabled={isActive}
                                >
                                    {isActive
                                        ? "Current plan"
                                        : isSelected
                                            ? "Selected"
                                            : `Choose ${plan.name}`}
                                </button>
                            </div>
                        );
                    })}
                </section>

                {/* CONFIRMACIÓN */}
                {selectedPlanData && !isActive && (
                    <section className="card">
                        <h3>Confirm your subscription</h3>
                        <p className="muted">
                            You’ll receive one curated trip every month, based on your
                            preferences.
                        </p>

                        <div className="summary">
                            <strong>{selectedPlanData.name}</strong>
                            <span>
                                {selectedPlanData.promoPrice || selectedPlanData.price} €
                            </span>
                        </div>

                        <button
                            className="btnPrimary full"
                            disabled={loading}
                            onClick={confirmSubscription}
                        >
                            {loading ? "Confirming…" : "Confirm subscription"}
                        </button>
                    </section>
                )}

                {/* TRANQUILIDAD */}
                <section className="card subtle">
                    <p className="small muted">
                        This is a demo subscription. No payment is required.<br />
                        You can skip any month and keep your subscription active.
                    </p>
                </section>
            </div>
        </div>
    );
}
