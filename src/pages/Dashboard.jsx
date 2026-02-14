import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    collection,
    query,
    where,
    orderBy,
    onSnapshot,
} from "firebase/firestore";
import { Plus, Radio, BookOpen, Utensils, Gamepad2, Dribbble } from "lucide-react";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import BeaconCard from "../components/BeaconCard";

const categories = [
    { label: "All", value: null, icon: Radio },
    { label: "Study", value: "Study", icon: BookOpen },
    { label: "Food", value: "Food", icon: Utensils },
    { label: "Chill", value: "Chill", icon: Gamepad2 },
    { label: "Sports", value: "Sports", icon: Dribbble },
];

export default function Dashboard() {
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    const [beacons, setBeacons] = useState([]);
    const [filter, setFilter] = useState(null);
    const [beaconsLoading, setBeaconsLoading] = useState(true);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!authLoading && !user) {
            navigate("/", { replace: true });
        }
    }, [user, authLoading, navigate]);

    useEffect(() => {
        if (!user) {
            setBeaconsLoading(false);
            return;
        }

        setBeaconsLoading(true);

        const constraints = [
            where("status", "==", "active"),
            orderBy("expiresAt", "asc"),
        ];

        if (filter) {
            constraints.push(where("category", "==", filter));
        }

        const q = query(collection(db, "beacons"), ...constraints);

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const list = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                setBeacons(list);
                setBeaconsLoading(false);
            },
            (error) => {
                console.error("Firestore snapshot error:", error);
                setBeaconsLoading(false);
            }
        );

        return unsubscribe;
    }, [filter, user]);

    // Show spinner while auth state resolves
    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            </div>
        );
    }

    if (!user) return null; // redirect is in-flight

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
            <Navbar />

            <main className="mx-auto max-w-5xl px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold tracking-tight">
                        Live Radar{" "}
                        <span className="inline-block animate-pulse text-indigo-400">
                            📡
                        </span>
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                        See what&apos;s happening on campus right now.
                    </p>
                </div>

                {/* Category filters */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {categories.map((cat) => {
                        const Icon = cat.icon;
                        const active = filter === cat.value;
                        return (
                            <button
                                key={cat.label}
                                onClick={() => setFilter(cat.value)}
                                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${active
                                    ? "bg-indigo-600 text-white"
                                    : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                                    }`}
                            >
                                <Icon size={15} />
                                {cat.label}
                            </button>
                        );
                    })}
                </div>

                {/* Beacon grid */}
                {beaconsLoading ? (
                    <div className="flex justify-center py-20">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                    </div>
                ) : beacons.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-slate-500 text-lg">
                            No active beacons right now.
                        </p>
                        <p className="text-slate-600 text-sm mt-1">
                            Be the first — tap the + below!
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {beacons.map((b) => (
                            <BeaconCard key={b.id} beacon={b} />
                        ))}
                    </div>
                )}
            </main>

            {/* Floating Action Button */}
            <button
                onClick={() => navigate("/create")}
                className="fixed bottom-8 right-8 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 hover:scale-110 transition-all cursor-pointer"
                aria-label="Create Beacon"
            >
                <Plus size={28} />
            </button>
        </div>
    );
}
