import React, { useMemo, useState } from "react";

const FALLBACKS = [
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1473625247510-8ceb1760943f?auto=format&fit=crop&w=1400&q=80",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80",
];

export default function TripCard({ trip, primaryCtaLabel = "View trip", onPrimary }) {
    const [imgOk, setImgOk] = useState(true);

    const fallback = useMemo(() => {
        const idx = Math.abs(hash(trip?.id || "trip")) % FALLBACKS.length;
        return FALLBACKS[idx];
    }, [trip?.id]);

    const src = imgOk && trip?.media?.coverImageUrl ? trip.media.coverImageUrl : fallback;

    return (
        <div className="tripCard">
            <img
                className="tripImg"
                src={src}
                alt={trip?.title || "Trip"}
                loading="lazy"
                onError={() => setImgOk(false)}
            />
            <div className="tripBody">
                <div className="tripTitle">{trip?.title}</div>
                <div className="muted">{trip?.destination?.country}</div>
                <button className="btnPrimary small" onClick={onPrimary}>
                    {primaryCtaLabel}
                </button>
            </div>
        </div>
    );
}

function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h << 5) - h + str.charCodeAt(i);
    return h;
}
