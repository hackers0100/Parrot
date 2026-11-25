import { createContext, useContext } from "react";

export type AuthT = {
    logged: boolean;
    logout: () => void;
    refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthT | null>(null);

export const useAuth = () => useContext(AuthContext);
export default AuthContext;