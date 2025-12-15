import React from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../core/auth/AuthProvider.jsx";

export default function AppShell() {
    const { profile } = useAuth();
    const loc = useLocation();
    const hideTabs = loc.pathname.startsWith("/trip/"); // detail has back + still can keep tabs; adjust if you want

    return (
        <div className="app">
            <div className="appContent">
                <Outlet />
            </div>

            {!hideTabs && (
                <nav className="tabbar">
                    <Tab to="/" label="Home" icon="⌂" end />
                    <Tab to="/explore" label="Trips" icon="▦" />
                    <Tab to="/subscription" label="Subscriptions" icon="♦" />
                    <Tab to="/profile" label="Profile" icon="◯" />
                    {profile?.role === "admin" && <Tab to="/admin" label="Admin" icon="⚙" />}
                </nav>
            )}
        </div>
    );
}

function Tab({ to, label, icon, end }) {
    return (
        <NavLink to={to} end={end} className={({ isActive }) => "tab" + (isActive ? " active" : "")}>
            <div className="tabIcon">{icon}</div>
            <div className="tabLabel">{label}</div>
        </NavLink>
    );
}
