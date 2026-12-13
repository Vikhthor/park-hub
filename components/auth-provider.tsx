"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import axios from "axios";
// import SessionExpiredAlert from "@/components/session-expired-alert";
import { useSessionStorage } from "@/hooks/use-storage"

// const TOKEN_KEY = "token";
interface Reservation {
  id: string
  access_code: string
  start_time: string
  end_time: string
  vehicle: {
    license_number: string,
    vehicle_model: string,
    vehicle_color: string,
    vehicle_type: string
  }
}

interface AuthContextValue {
  showLoginDialog: boolean;
  setShowLoginDialog: (value: boolean) => void;
  isAuthenticated: boolean;
  currentReservation: Reservation | undefined;
  setCurrentReservation: (reservation: Reservation | undefined) => void 
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  authTokenKey?: string
  children: ReactNode;
}

export default function AuthProvider({ authTokenKey = "auth-token", children }: AuthProviderProps) {
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentReservation, setCurrentReservation] = useState<Reservation | undefined>()
  const [ authToken, setAuthToken ] = useSessionStorage(authTokenKey, "")

  const logout = useCallback(() => {
    // sessionStorage.removeItem(TOKEN_KEY);
    setAuthToken("")
    setIsAuthenticated(false);
    setShowLoginDialog(true);
  }, []);

  // Check token on mount
  useEffect(() => {
    // const authToken = sessionStorage.getItem(TOKEN_KEY);
    if (!authToken) {
      setShowLoginDialog(true);
    } else {
      setIsAuthenticated(true);
    }
  }, []);

  // Catch 401s from any axios call and surface the dialog
  useEffect(() => {
    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // sessionStorage.removeItem(TOKEN_KEY);
          setAuthToken("")
          setIsAuthenticated(false);
          setShowLoginDialog(true);
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptorId);
    };
  }, []);

  // Cross-tab: if the token is cleared in another tab, reflect it here too
  useEffect(() => {
    function handleStorageChange(e: StorageEvent) {
    //   if (e.key === TOKEN_KEY && !e.newValue) { 
    if (e.key === authTokenKey && !e.newValue) {
        setIsAuthenticated(false);
        setShowLoginDialog(true);
      }
    }
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const value: AuthContextValue = {
    showLoginDialog,
    setShowLoginDialog,
    isAuthenticated,
    currentReservation,
    setCurrentReservation,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {/* <SessionExpiredAlert
        open={showLoginDialog}
        onClose={() => setShowLoginDialog(false)}
      /> */}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}