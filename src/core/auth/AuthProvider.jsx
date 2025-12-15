import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/firebase.js";

const Ctx = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (u) => {
            setUser(u || null);
            setProfile(null);

            if (!u) {
                setLoading(false);
                return;
            }

            // Ensure user doc exists
            const ref = doc(db, "users", u.uid);
            await setDoc(
                ref,
                {
                    uid: u.uid,
                    email: u.email || "",
                    displayName: u.displayName || "",
                    role: "user",
                    onboardingCompleted: false,
                    subscription: { status: "inactive", planId: null, startedAt: null },
                    preferences: null,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                },
                { merge: true }
            );

            const unsubProfile = onSnapshot(ref, (snap) => {
                setProfile(snap.exists() ? snap.data() : null);
                setLoading(false);
            });

            return () => unsubProfile();
        });

        return () => unsub();
    }, []);

    const value = useMemo(
        () => ({
            user,
            profile,
            loading,
            logout: () => signOut(auth),
        }),
        [user, profile, loading]
    );

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
    return useContext(Ctx);
}
