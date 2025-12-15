import React, { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../core/firebase/firebase.js";
import TripCard from "../ui/trips/TripCard.jsx";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function ExploreScreen() {
    const nav = useNavigate();
    const [params] = useSearchParams();
    const [trips, setTrips] = useState([]);
    const [q, setQ] = useState("");
    const tag = params.get("tag");

    useEffect(() => {
        (async () => {
            const snap = await getDocs(collection(db, "trips"));
            const all = snap.docs
                .map((d) => ({ id: d.id, ...d.data() }))
                .filter((t) => t.status === "published");
            setTrips(all);
        })().catch(console.error);
    }, []);

    const filtered = useMemo(() => {
        return trips.filter((t) => {
            const matchesTag = tag ? (t.tags || []).includes(tag) : true;
            const matchesQ = q
                ? (t.title || "").toLowerCase().includes(q.toLowerCase()) ||
                (t.subtitle || "").toLowerCase().includes(q.toLowerCase()) ||
                (t.destination?.country || "").toLowerCase().includes(q.toLowerCase()) ||
                (t.destination?.cityOrRegion || "").toLowerCase().includes(q.toLowerCase())
                : true;
            return matchesTag && matchesQ;
        });
    }, [trips, q, tag]);

    return (
        <div className="page">
            <header className="topbar">
                <button className="iconBtn" onClick={() => nav(-1)}>←</button>
                <h1 className="topTitle">Explore</h1>
                <div style={{ width: 40 }} />
            </header>

            <div className="stack">
                <div className="card">
                    <label className="label">Search</label>
                    <input
                        className="input"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Search destinations, vibes, or themes…"
                    />
                    {tag && <div className="muted">Filter: #{tag}</div>}
                </div>

                <div className="list">
                    {filtered.map((t) => (
                        <TripCard
                            key={t.id}
                            trip={t}
                            primaryCtaLabel="View trip"
                            onPrimary={() => nav(`/trip/${t.id}`)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
