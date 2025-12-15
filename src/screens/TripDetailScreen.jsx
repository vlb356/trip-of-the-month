import React, { useEffect, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../core/firebase/firebase.js";
import { useAuth } from "../core/auth/AuthProvider.jsx";
import { useNavigate, useParams } from "react-router-dom";

export default function TripDetailScreen() {
    const { tripId } = useParams();
    const nav = useNavigate();
    const { user } = useAuth();

    const [trip, setTrip] = useState(null);
    const [includes, setIncludes] = useState(null);
    const [excludes, setExcludes] = useState(null);
    const [fav, setFav] = useState(false);

    useEffect(() => {
        (async () => {
            const tDoc = await getDoc(doc(db, "trips", tripId));
            if (!tDoc.exists()) return;
            const t = { id: tDoc.id, ...tDoc.data() };
            setTrip(t);

            if (t.includesStandardKey) {
                const inc = await getDoc(doc(db, "standards", t.includesStandardKey));
                setIncludes(inc.exists() ? inc.data() : null);
            }
            if (t.excludesStandardKey) {
                const exc = await getDoc(doc(db, "standards", t.excludesStandardKey));
                setExcludes(exc.exists() ? exc.data() : null);
            }
        })().catch(console.error);
    }, [tripId]);

    async function toggleFav() {
        if (!user || !trip) return;
        const ref = doc(db, "favorites", user.uid, "trips", trip.id);
        if (!fav) {
            await setDoc(ref, { tripId: trip.id, savedAt: serverTimestamp() }, { merge: true });
            setFav(true);
        } else {
            // simplest: mark removed; (or deleteDoc if you prefer)
            await setDoc(ref, { removed: true, updatedAt: serverTimestamp() }, { merge: true });
            setFav(false);
        }
    }

    if (!trip) return <div className="page center">Loading…</div>;

    return (
        <div className="page">
            <header className="topbar">
                <button className="iconBtn" onClick={() => nav(-1)} aria-label="Back">←</button>
                <h1 className="topTitle">Trip Details</h1>
                <button className="iconBtn" onClick={toggleFav} aria-label="Favorite">{fav ? "♥" : "♡"}</button>
            </header>

            <div className="stack">
                <div className="heroCard">
                    <img
                        className="heroImg"
                        src={trip.media?.coverImageUrl || "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80"}
                        alt={trip.title}
                        loading="lazy"
                    />

                </div>

                <div className="card">
                    <h2 className="cursive">{trip.title}</h2>
                    <p className="muted">{trip.subtitle}</p>
                    <p>{trip.description}</p>
                    <div className="chips">
                        {(trip.tags || []).slice(0, 6).map((t) => (
                            <span key={t} className="chip on">{t}</span>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <div className="sectionTitle">Itinerary</div>
                    {(trip.itineraryTemplate?.days || []).map((d) => (
                        <div key={d.dayNumber} className="itDay">
                            <div className="itDayTitle">Day {d.dayNumber}</div>
                            <div className="itBlocks">
                                {(d.blocks || []).map((b, idx) => (
                                    <div key={idx} className="itBlock">
                                        <div className="itTime">{b.time}</div>
                                        <div>
                                            <div className="itName">{b.title}</div>
                                            <div className="muted">{b.details}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="card split">
                    <div>
                        <div className="sectionTitle">{includes?.title || "What’s included"}</div>
                        <ul className="ul">
                            {(includes?.items || []).map((x, i) => <li key={i}>{x}</li>)}
                        </ul>
                    </div>
                    <div>
                        <div className="sectionTitle">{excludes?.title || "What’s not included"}</div>
                        <ul className="ul">
                            {(excludes?.items || []).map((x, i) => <li key={i}>{x}</li>)}
                        </ul>
                    </div>
                </div>

                <div className="card">
                    <div className="sectionTitle">Local tips</div>
                    {(trip.localTips || []).map((t, i) => (
                        <div key={i} className="tip">
                            <div className="tipTitle">{t.title}</div>
                            <div className="muted">{t.text}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
