import React, { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import { AuthProvider, useAuth } from "./core/auth/AuthProvider.jsx";
import { seedIfEmpty } from "./core/seed/seed.js";

import AppShell from "./ui/shell/AppShell.jsx";

import AuthScreen from "./screens/AuthScreen.jsx";
import OnboardingScreen from "./screens/OnboardingScreen.jsx";
import HomeScreen from "./screens/HomeScreen.jsx";
import ExploreScreen from "./screens/ExploreScreen.jsx";
import TripDetailScreen from "./screens/TripDetailScreen.jsx";
import SubscriptionScreen from "./screens/SubscriptionScreen.jsx";
import ProfileScreen from "./screens/ProfileScreen.jsx";
import AdminScreen from "./screens/AdminScreen.jsx";

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="page center">Loading…</div>;
  if (!user) return <Navigate to="/auth" replace state={{ from: loc.pathname }} />;
  return children;
}

function RequireAdmin({ children }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <div className="page center">Loading…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (profile?.role !== "admin") return <Navigate to="/" replace />;
  return children;
}

function RequireOnboarded({ children }) {
  const { profile, loading } = useAuth();
  if (loading) return <div className="page center">Loading…</div>;
  if (!profile) return <div className="page center">Loading profile…</div>;
  if (!profile.onboardingCompleted) return <Navigate to="/onboarding" replace />;
  return children;
}

export default function App() {
  useEffect(() => {
    // Seed demo data (plans + sample trips) once, if empty
    seedIfEmpty().catch(console.error);
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route path="/auth" element={<AuthScreen />} />
        <Route
          path="/onboarding"
          element={
            <RequireAuth>
              <OnboardingScreen />
            </RequireAuth>
          }
        />

        {/* Main app inside AppShell (tab bar) */}
        <Route
          path="/"
          element={
            <RequireAuth>
              <RequireOnboarded>
                <AppShell />
              </RequireOnboarded>
            </RequireAuth>
          }
        >
          <Route index element={<HomeScreen />} />
          <Route path="explore" element={<ExploreScreen />} />
          <Route path="subscription" element={<SubscriptionScreen />} />
          <Route path="profile" element={<ProfileScreen />} />
          <Route path="trip/:tripId" element={<TripDetailScreen />} />
          <Route
            path="admin"
            element={
              <RequireAdmin>
                <AdminScreen />
              </RequireAdmin>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
  