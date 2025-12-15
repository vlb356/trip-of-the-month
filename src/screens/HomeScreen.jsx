import React, { useEffect, useMemo, useState } from "react";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "../core/firebase/firebase.js";
import { useAuth } from "../core/auth/AuthProvider.jsx";
import { ensureMonthlyAssignment } from "../core/trips/assignMonthlyTrip.js";
import TripCard from "../ui/trips/TripCard.jsx";
import { useNavigate } from "react-router-dom";

export default function HomeScreen() {
    const { user, profile } = useAuth();
    const nav = useNavigate();

    const [trips, setTrips] = useState([]);
    const [monthlyTrip, setMonthlyTrip] = useState(null);
    const [loading, setLoading] = useState(true);

    const planId = profile?.subscription?.planId || "basic";
    const isActive = profile?.subscription?.status === "active";

    useEffect(() => {
        let alive = true;

        async function load() {
            setLoading(true);

            // Load trips
            const snap = await getDocs(collection(db, "trips"));
            const allTrips = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((t) => t.status === "published");
            if (!alive) return;
            setTrips(allTrips);

            // Ensure monthly assignment only if subscribed
            if (isActive && user && profile?.preferences) {
                const historyIds = []; // optional: load last months trips
                await ensureMonthlyAssignment({ uid: user.uid, prefs: profile.preferences, planId, historyTripIds: historyIds });

                // Get current month assignment
                const periodKey = new Date().toISOString().slice(0, 7);
                const aId = `${user.uid}_${periodKey}`;
                const aDoc = await getDoc(doc(db, "assignments", aId));
                const tripId = aDoc.exists() ? aDoc.data().tripId : null;
                const found = allTrips.find((t) => t.id === tripId) || null;
                if (!alive) return;
                setMonthlyTrip(found);
            } else {
                setMonthlyTrip(null);
            }

            setLoading(false);
        }

        load().catch(console.error);
        return () => (alive = false);
    }, [user, profile?.preferences, profile?.subscription?.status, profile?.subscription?.planId]);

    const featured = useMemo(() => trips.slice(0, 6), [trips]);

    if (loading) return <div className="page center">Loading…</div>;

    return (
        <div className="page">
            <header className="topbar">
                <button className="iconBtn" aria-label="Menu" onClick={() => nav("/profile")}>≡</button>
                <h1 className="topTitle">Trip of the Month</h1>
                <button className="iconBtn" aria-label="Search" onClick={() => nav("/explore")}>⌕</button>
            </header>

            <div className="stack">
                <section>
                    <h2 className="cursive">Your Trip of the Month</h2>

                    {!isActive ? (
                        <div className="card">
                            <p className="muted">
                                Subscribe and receive a curated trip every month — zero planning.
                            </p>
                            <button className="btnPrimary" onClick={() => nav("/subscription")}>
                                View plans
                            </button>
                        </div>
                    ) : monthlyTrip ? (
                        <TripCard
                            trip={monthlyTrip}
                            primaryCtaLabel="View trip"
                            onPrimary={() => nav(`/trip/${monthlyTrip.id}`)}
                        />
                    ) : (
                        <div className="card">
                            <p className="muted">We’re curating your trip…</p>
                        </div>
                    )}
                </section>

                <section>
                    <h3 className="sectionHeading">Featured Trips</h3>
                    <div className="list">
                        {featured.map((t) => (
                            <TripCard key={t.id} trip={t} primaryCtaLabel="View trip" onPrimary={() => nav(`/trip/${t.id}`)} />
                        ))}
                    </div>
                </section>

                <section>
                    <h3 className="sectionHeading">Browse</h3>
                    <div className="chips">
                        {["Adventure", "Relaxation", "Food", "Culture", "Nature", "Budget"].map((c) => (
                            <button key={c} className="chip" onClick={() => nav(`/explore?tag=${encodeURIComponent(c.toLowerCase())}`)}>
                                {c}
                            </button>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
