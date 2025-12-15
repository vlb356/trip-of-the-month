export function scoreTripForUser(trip, prefs, planId) {
    if (!trip?.supportedPlans?.includes(planId)) return -1;
    if (trip.status !== "published") return -1;

    const styles = prefs?.styles || [];
    const climate = prefs?.climate || [];
    const budgetVibe = prefs?.budgetVibe || "balanced";
    const pace = prefs?.pace || "balanced";
    const accommodationPreference = prefs?.accommodationPreference || "semi-private";

    // Tag match
    let tagScore = 0;
    for (const s of styles) {
        if (trip.tags?.includes(s)) tagScore += 1;
    }

    // Vibe score (if present)
    let vibeScore = 0;
    if (trip.vibeScores) {
        for (const s of styles) {
            if (trip.vibeScores[s] != null) vibeScore += trip.vibeScores[s];
        }
    }

    // Accommodation alignment (soft)
    const accMap = { shared: 1, "semi-private": 2, "private": 3, "private/premium": 3 };
    const userAcc = accMap[accommodationPreference] || 2;
    const tripAcc = accMap[trip.accommodationTier] || 2;
    const accScore = 1 - Math.min(Math.abs(userAcc - tripAcc) / 2, 1);

    // Plan weight (Explorer expects more premium)
    const planWeight = planId === "explorer" ? 1.15 : planId === "adventurer" ? 1.05 : 1.0;

    // Basic “closest match” scoring
    const total = (tagScore * 1.2 + vibeScore * 1.5 + accScore * 1.0) * planWeight;

    return total;
}

export function pickBestTrip(trips, prefs, planId, excludeIds = []) {
    const candidates = trips.filter((t) => !excludeIds.includes(t.id));
    let best = null;
    let bestScore = -1;

    for (const t of candidates) {
        const s = scoreTripForUser(t, prefs, planId);
        if (s > bestScore) {
            bestScore = s;
            best = t;
        }
    }
    return { best, bestScore };
}
