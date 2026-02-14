import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Sparkles } from "lucide-react";

export default function Login() {
    const { loginWithGoogle, user, loading } = useAuth();
    const navigate = useNavigate();

    // 1. THE AUTOMATIC SENSOR
    // This watches the 'user' variable. As soon as it exists, it moves you to Dashboard.
    useEffect(() => {
        if (user) {
            console.log("✅ User detected:", user.email);
            navigate("/dashboard");
        }
    }, [user, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-4">
            {/* Background decoration */}
            <div className="absolute top-1/4 left-1/4 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl pointer-events-none" />

            <div className="relative z-10 w-full max-w-md space-y-8 rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl shadow-2xl">
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/25">
                        <Sparkles className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">
                        JoinIn
                    </h1>
                    <p className="mt-2 text-slate-400">
                        SRM AP's Pulse — Find your people, right now.
                    </p>
                </div>

                <div className="mt-8 space-y-4">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-4 gap-2">
                            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                            <p className="text-sm text-slate-500">Verifying session...</p>
                        </div>
                    ) : user ? (
                        <div className="text-center p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
                            ✅ Logged in as {user.email} <br />
                            <span className="text-xs text-slate-400">Redirecting...</span>
                        </div>
                    ) : (
                        <button
                            onClick={loginWithGoogle}
                            className="group relative flex w-full items-center justify-center gap-3 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white transition-all hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/25 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900 cursor-pointer"
                        >
                            {/* Google G Logo */}
                            <svg className="h-5 w-5 fill-white" viewBox="0 0 24 24">
                                <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 0.507 5.387 0 12s5.36 12 12 12c3.6 0 6.32-1.173 8.2-4.253 1.307-2.133 1.707-5.16 1.707-7.827h-9.427z" />
                            </svg>
                            Sign in with Google
                        </button>
                    )}

                    <p className="text-center text-xs text-slate-500">
                        Only <span className="font-medium text-indigo-400">@srmap.edu.in</span> emails are allowed.
                    </p>
                </div>
            </div>
        </div>
    );
}