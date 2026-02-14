import { createContext, useContext, useEffect, useState } from "react";
import {
    signInWithPopup, // <--- Back to Popup (Simpler & works better on 127.0.0.1)
    signOut as firebaseSignOut,
    onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, googleProvider, db } from "../lib/firebase";

const AuthContext = createContext(null);

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Monitor Auth State (Still needed to keep you logged in on refresh)
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                console.log("✅ Auth State: Logged in as", firebaseUser.email);
                setUser(firebaseUser);
            } else {
                setUser(null);
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    async function loginWithGoogle() {
        try {
            console.log("👉 Opening Popup...");
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            console.log("✅ Popup Success:", user.email);

            // 1. Domain Check
            if (!user.email.endsWith("@srmap.edu.in")) {
                alert("Restricted: SRM AP Students Only.");
                await firebaseSignOut(auth);
                return;
            }

            // 2. Save to Firestore
            await setDoc(doc(db, "users", user.uid), {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
                lastSeen: serverTimestamp(),
            }, { merge: true });

        } catch (error) {
            console.error("❌ Login Failed:", error);
            // This alert will tell us EXACTLY what is wrong if it fails
            alert(`Login Error: ${error.message}`);
        }
    }

    async function logout() {
        await firebaseSignOut(auth);
    }

    const value = { user, loading, loginWithGoogle, logout };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}