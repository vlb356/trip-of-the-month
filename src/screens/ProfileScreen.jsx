import React, { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    where,
    orderBy,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../core/firebase/firebase.js";

function getCurrentPeriodKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function ProfileScreen() {
    const nav = useNavigate();
    const auth = getAuth();
    const firebaseUser = auth.currentUser;

    const [userDoc, setUserDoc] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    const currentPeriod = getCurrentPeriodKey();

    useEffect(() => {
        if (!firebaseUser) return;

        async function loadData() {
            try {
                // User
                const userRef = doc(db, "users", firebaseUser.uid);
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                    setUserDoc(userSnap.data());
                }

                // Assignments
                const q = query(
                    collection(db, "assignments"),
                    where("uid", "==", firebaseUser.uid),
                    orderBy("periodKey", "desc")
                );

                const snap = await getDocs(q);
                setHistory(
                    snap.docs.map((d) => ({
                        id: d.id,
                        ...d.data(),
                    }))
                );
            } catch (e) {
                console.error("Error loading profile", e);
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [firebaseUser]);

    if (loading) {
        return (
            <div className="page center">
                <p className="muted">Loading your space…</p>
            </div>
        );
    }

    const subscription = userDoc?.subscription;
    const isActive = subscription?.status === "active";
    const currentMonth = history.find((h) => h.periodKey === currentPeriod);

    return (
        <div className="page">
            <header className="topbar">
                <h1 className="topTitle">Profile</h1>
                <div style={{ width: 40 }} />
            </header>

            <div className="stack">

                {/* USER */}
                <section className="card center">
                    <div
                        style={{
                            width: 64,
                            height: 64,
                            borderRadius: "50%",
                            background: "#e5e7eb",
                            margin: "0 auto 12px",
                        }}
                    />
                    <strong>{firebaseUser.email}</strong>
                    <div className="muted">
                        {isActive ? "Active subscriber" : "Not subscribed"}
                    </div>
                </section>

                {/* CURRENT SUBSCRIPTION */}
                <section className="card">
                    <h3>Your subscription</h3>

                    {isActive ? (
                        <>
                            <div className="muted">
                                Plan: <strong>{subscription.planId}</strong>
                            </div>
                            <div className="muted">
                                Monthly price: {subscription.price} €
                            </div>

                            <button
                                className="btnPrimary outline full"
                                onClick={() => nav("/subscription")}
                            >
                                Manage subscription
                            </button>
                        </>
                    ) : (
                        <>
                            <p className="muted">
                                You’re not subscribed yet.
                            </p>
                            <button
                                className="btnPrimary full"
                                onClick={() => nav("/subscription")}
                            >
                                Start subscription
                            </button>
                        </>
                    )}
                </section>

                {/* THIS MONTH */}
                {isActive && (
                    <section className="card">
                        <h3>This month</h3>

                        {!currentMonth && (
                            <p className="muted">
                                Your trip is being curated based on your preferences.
                            </p>
                        )}

                        {currentMonth?.status === "skipped" && (
                            <p className="muted">
                                You decided to skip this month.
                                Your subscription remains active.
                            </p>
                        )}

                        {currentMonth?.status === "assigned" && (
                            <>
                                <p className="muted">
                                    Your trip is ready.
                                </p>
                                <button
                                    className="btnPrimary full"
                                    onClick={() => nav(`/trip/${currentMonth.tripId}`)}
                                >
                                    View trip
                                </button>
                            </>
                        )}
                    </section>
                )}

                {/* HISTORY */}
                <section className="card">
                    <h3>Monthly history</h3>

                    {history.length === 0 && (
                        <p className="muted small">
                            No trips yet.
                        </p>
                    )}

                    <ul className="historyList">
                        {history.map((item) => (
                            <li key={item.id} className="historyItem">
                                <div>
                                    <strong>{item.periodKey}</strong>
                                    <div className="muted small">
                                        {item.status === "assigned"
                                            ? "Trip assigned"
                                            : "Month skipped"}
                                    </div>
                                </div>

                                {item.status === "assigned" && (
                                    <button
                                        className="btnPrimary small"
                                        onClick={() => nav(`/trip/${item.tripId}`)}
                                    >
                                        Open
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>

            </div>
        </div>
    );
}
