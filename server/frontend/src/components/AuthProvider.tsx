import { useEffect, useRef, useState } from "react";
import AuthContext from "@/contexts/AuthContext";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate, Outlet, useSearchParams } from 'react-router-dom'
import { get_me, logout as api_logout } from "@/lib/api";
import { useAuthStore } from "@/hooks/useStore";
import LoadingSpinner from "./LoadingSpinner";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
    const [logged, setLogged] = useState<boolean>(false);
    const inFlightRef = useRef<Promise<void> | null>(null);
    const authState = useAuthStore();

    async function refresh() {
        if (inFlightRef.current) return inFlightRef.current;

        const promise = (async () => {
            const token = localStorage.getItem("auth_token");
            if (!token) {
                authState.resetAuth();
                setLogged(false);
                return;
            }
            try {
                const resp = await get_me(token);
                if (resp.status === 429) return;
                if (resp.status !== 200 || !resp.authenticated) {
                    authState.resetAuth();
                    setLogged(false);
                    return;
                }
                authState.setMeResponse(resp);
                setLogged(true);
            } catch {
                authState.resetAuth();
                setLogged(false);
            } finally {
                inFlightRef.current = null;
            }
        })();

        inFlightRef.current = promise;
        return promise;
    }
    useEffect(() => { refresh() }, [])

    function logout() {
        authState.resetAuth();
        setLogged(false);
        api_logout();
        localStorage.removeItem("auth_token");
    }

    return (
        <AuthContext.Provider value={{ logged, logout, refresh }}>
            {children}
        </AuthContext.Provider>
    );
}
export function PrivateRoutes() {
    const { isLoading, user } = useAuthStore();

    useEffect(() => {
        if (!isLoading && !user) {
            window.location.replace('http://localhost:5173/api/v1/auth/login'); // Use your actual backend port
        }
    }, [isLoading, user]);

    if (isLoading) return <LoadingSpinner />;
    if (user) return <Outlet />;

    return null;
}

export function Callback() {
    const [searchParams] = useSearchParams();
    const auth = useAuth();
    const [done, setDone] = useState(false);

    useEffect(() => {
        const token = searchParams.get("code") || "";
        if (token) {
            localStorage.setItem("auth_token", token);
            auth?.refresh().finally(() => setDone(true));
        } else {
            setDone(true);
        }
    }, [searchParams]);

    return done ? <Navigate to="/dashboard" replace /> : <LoadingSpinner />
}