import { collection, doc, getDocs, query, setDoc, where, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase.js";
import { pickBestTrip } from "./matching.js";

function periodKeyNow() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
}

export async function ensureMonthlyAssignment({ uid, prefs, planId, historyTripIds = [] }) {
    const periodKey = periodKeyNow();

    // If assignment exists, do nothing
    const qA = query(collection(db, "assignments"), where("uid", "==", uid), where("periodKey", "==", periodKey));
    const existing = await getDocs(qA);
    if (!existing.empty) return { periodKey, alreadyExists: true };

    // Load published trips
    const snap = await getDocs(collection(db, "trips"));
    const trips = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const { best, bestScore } = pickBestTrip(trips, prefs, planId, historyTripIds);
    const assignmentId = `${uid}_${periodKey}`;

    // Fallback is naturally the best available even if score low
    await setDoc(
        doc(db, "assignments", assignmentId),
        {
            uid,
            periodKey,
            tripId: best?.id || null,
            status: best ? "assigned" : "skipped",
            algorithmVersion: "v1",
            matchScore: bestScore,
            fallbackUsed: true,
            createdAt: serverTimestamp(),
        },
        { merge: true }
    );

    return { periodKey, tripId: best?.id || null, bestScore };
}
