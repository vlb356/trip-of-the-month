import { collection, doc, getCountFromServer, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase.js";

const demoPlans = [
    {
        id: "basic",
        name: "Basic",
        price: 250,
        promoActive: false,
        promoPrice: null,
        features: [
            "Shared accommodation",
            "Group activities",
            "One monthly trip",
            "Authentic local experiences",
            "Professional support",
        ],
        displayOrder: 1,
    },
    {
        id: "adventurer",
        name: "Adventurer",
        price: 270,
        promoActive: false,
        promoPrice: null,
        features: [
            "Shared or semi-private accommodation",
            "Group or solo activities",
            "Enhanced local experiences",
            "Priority booking",
        ],
        displayOrder: 2,
    },
    {
        id: "explorer",
        name: "Explorer",
        price: 290,
        promoActive: true,
        promoPrice: 275,
        features: [
            "Private or premium accommodation",
            "Premium destinations",
            "Itinerary add-ons",
            "Priority support",
        ],
        displayOrder: 3,
    },
];

const demoTrips = [
    {
        id: "swiss-alps",
        title: "Explore the Swiss Alps",
        subtitle: "Fresh air, iconic landscapes, and slow-luxury moments.",
        description:
            "A curated alpine escape designed for breathtaking scenery, cozy villages, and unforgettable hikes — without the planning headache.",
        tags: ["adventure", "nature", "premium"],
        destination: { country: "Switzerland", cityOrRegion: "Interlaken & Lauterbrunnen" },
        durationDays: 3,
        difficulty: "medium",
        vibeScores: { adventure: 0.8, relax: 0.4, food: 0.3, culture: 0.4, nature: 0.95 },
        accommodationTier: "semi-private",
        supportedPlans: ["basic", "adventurer", "explorer"],
        itineraryTemplate: {
            days: [
                {
                    dayNumber: 1,
                    blocks: [
                        { time: "09:00", title: "Arrival + village stroll", details: "Check in and take it slow.", type: "arrival" },
                        { time: "12:30", title: "Scenic lunch", details: "Local comfort food with mountain views.", type: "food" },
                        { time: "18:00", title: "Golden-hour viewpoint", details: "Short hike, big reward.", type: "nature" },
                    ],
                },
                {
                    dayNumber: 2,
                    blocks: [
                        { time: "08:30", title: "Alpine trail highlight", details: "A curated route matched to your pace.", type: "adventure" },
                        { time: "13:00", title: "Cheese & chocolate tasting", details: "Small, authentic spots.", type: "food" },
                        { time: "19:00", title: "Cozy night in", details: "Wind down like a local.", type: "relax" },
                    ],
                },
                {
                    dayNumber: 3,
                    blocks: [
                        { time: "09:30", title: "Lake stop", details: "A calm morning by the water.", type: "relax" },
                        { time: "13:00", title: "Final editorial moments", details: "Photo spots, souvenirs, and check-out.", type: "culture" },
                    ],
                },
            ],
        },
        includesStandardKey: "standard_includes",
        excludesStandardKey: "standard_excludes",
        localTips: [
            { title: "Local etiquette", text: "Keep trails clean and greet people — it’s part of the charm." },
            { title: "Best time", text: "Early mornings for quieter viewpoints and softer light." },
        ],
        media: {
            coverImageUrl:
                "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80",
            galleryUrls: [],
        },
        status: "published",
    },
    {
        id: "paris-getaway",
        title: "Paris Getaway",
        subtitle: "Cafés, galleries, and golden streets.",
        description:
            "A curated city-break for culture, food, and effortless romance — designed to feel like a magazine feature.",
        tags: ["culture", "food", "relax"],
        destination: { country: "France", cityOrRegion: "Paris" },
        durationDays: 3,
        difficulty: "easy",
        vibeScores: { adventure: 0.2, relax: 0.6, food: 0.9, culture: 0.95, nature: 0.2 },
        accommodationTier: "private",
        supportedPlans: ["adventurer", "explorer"],
        itineraryTemplate: {
            days: [
                {
                    dayNumber: 1,
                    blocks: [
                        { time: "10:00", title: "Neighborhood coffee ritual", details: "Start like a local.", type: "food" },
                        { time: "13:00", title: "Curated museum slot", details: "Pick 1 wing, not the whole place.", type: "culture" },
                        { time: "20:00", title: "Dinner with a view", details: "A spot chosen for vibe, not hype.", type: "food" },
                    ],
                },
                { dayNumber: 2, blocks: [{ time: "11:00", title: "Market + picnic", details: "Seasonal bites & people-watching.", type: "food" }] },
                { dayNumber: 3, blocks: [{ time: "09:30", title: "Morning walk route", details: "A calm, photogenic loop.", type: "relax" }] },
            ],
        },
        includesStandardKey: "standard_includes",
        excludesStandardKey: "standard_excludes",
        localTips: [{ title: "Small win", text: "Book one highlight, keep the rest open." }],
        media: {
            coverImageUrl:
                "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1400&q=80",
            galleryUrls: [],
        },
        status: "published",
    },
];

export async function seedIfEmpty() {
    const tripsCol = collection(db, "trips");
    const plansCol = collection(db, "plans");

    const tripsCount = await getCountFromServer(tripsCol);
    const plansCount = await getCountFromServer(plansCol);

    if (plansCount.data().count === 0) {
        for (const p of demoPlans) {
            await setDoc(doc(db, "plans", p.id), { ...p, updatedAt: serverTimestamp() }, { merge: true });
        }
    }

    if (tripsCount.data().count === 0) {
        for (const t of demoTrips) {
            await setDoc(
                doc(db, "trips", t.id),
                { ...t, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
                { merge: true }
            );
        }
    }

    // Standard include/exclude lists (single doc each)
    await setDoc(
        doc(db, "standards", "standard_includes"),
        {
            title: "What’s included",
            items: ["Curated itinerary", "Local tips", "Professional support", "One monthly trip experience"],
            updatedAt: serverTimestamp(),
        },
        { merge: true }
    );

    await setDoc(
        doc(db, "standards", "standard_excludes"),
        {
            title: "What’s not included",
            items: ["Flights", "Hotel booking management", "Real-time reservations", "Travel insurance"],
            updatedAt: serverTimestamp(),
        },
        { merge: true }
    );
}
