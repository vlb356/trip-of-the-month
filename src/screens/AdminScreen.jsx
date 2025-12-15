import React, { useEffect, useState } from "react";
import { collection, doc, getDocs, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../core/firebase/firebase.js";

export default function AdminScreen() {
    const [trips, setTrips] = useState([]);

    useEffect(() => {
        (async () => {
            const snap = await getDocs(collection(db, "trips"));
            setTrips(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        })().catch(console.error);
    }, []);

    async function togglePublish(trip) {
        await setDoc(
            doc(db, "trips", trip.id),
            { status: trip.status === "published" ? "draft" : "published", updatedAt: serverTimestamp() },
            { merge: true }
        );
        setTrips((prev) =>
            prev.map((t) => (t.id === trip.id ? { ...t, status: trip.status === "published" ? "draft" : "published" } : t))
        );
    }

    return (
        <div className="page">
            <header className="topbar">
                <h1 className="topTitle">Admin</h1>
            </header>

            <div className="stack">
                <div className="card">
                    <div className="sectionTitle">Trips</div>
                    <p className="muted">Basic admin actions: publish/unpublish.</p>
                </div>

                <div className="list">
                    {trips.map((t) => (
                        <div key={t.id} className="card">
                            <div className="row">
                                <div>
                                    <div className="planName">{t.title}</div>
                                    <div className="muted">{t.destination?.country} — {t.destination?.cityOrRegion}</div>
                                </div>
                                <div className="badge">{t.status}</div>
                            </div>
                            <button className="btnPrimary" onClick={() => togglePublish(t)}>
                                {t.status === "published" ? "Unpublish" : "Publish"}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
