"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
  Suspense
} from "react";
import axios from "axios";
// import SessionExpiredAlert from "@/components/session-expired-alert";
import LoginDialog from "@/components/login-dialog";
import { SignUpStepperDialog } from "./signup-dialog";
import { PasswordResetStepperDialog } from "./password-reset-dialog";
import { useSessionStorage } from "@/hooks/use-storage"
import { Reservation, User } from "@/lib/types"
// const TOKEN_KEY = "token";

interface AuthContextValue {
  showLoginDialog: boolean;
  setShowLoginDialog: (value: boolean) => void;
  showSignupDialog: boolean;
  setShowSignupDialog: (value: boolean) => void;
  showPasswordResetDialog: boolean;
  setShowPasswordResetDialog: (value: boolean) => void;
  isAuthenticated: boolean;
  sessionUser: User, 
  setSessionUser: (value: User) => void;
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
  const [showSignupDialog, setShowSignupDialog] = useState(false);
  const [showPasswordResetDialog, setShowPasswordResetDialog] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentReservation, setCurrentReservation] = useSessionStorage("current-reservation", null)
  const [ authToken, setAuthToken ] = useSessionStorage(authTokenKey, "")
  const [ sessionUser, setSessionUser] = useSessionStorage("session-user", {})

  const logout = useCallback(() => {
    // sessionStorage.removeItem(TOKEN_KEY);
    setAuthToken("")
    setIsAuthenticated(false);
    setSessionUser({...sessionUser, id: null})
    // setShowLoginDialog(true);
  }, []);

  // Check token on mount
  useEffect(() => {
    // const authToken = sessionStorage.getItem(TOKEN_KEY);
    if (!authToken) {
      // setShowLoginDialog(true);
      setSessionUser({...sessionUser, id: null})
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
          // setShowLoginDialog(true);
          setSessionUser({...sessionUser, id: null})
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
        // setShowLoginDialog(true);
        setSessionUser({...sessionUser, id: null})
      }
    }
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const value: AuthContextValue = {
    showLoginDialog,
    setShowLoginDialog,
    showSignupDialog,
    setShowSignupDialog,
    showPasswordResetDialog,
    setShowPasswordResetDialog,
    isAuthenticated,
    sessionUser,
    setSessionUser,
    currentReservation,
    setCurrentReservation,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <Suspense fallback={<div>Loading...</div>}>
        <LoginDialog
          open={showLoginDialog}
          onClose={() => setShowLoginDialog(false)}
        />
        <SignUpStepperDialog
          open={showSignupDialog}
          onClose={() => setShowSignupDialog(false)}
        />
        <PasswordResetStepperDialog
          open={showPasswordResetDialog}
          onClose={() => setShowPasswordResetDialog(false)}
        />
      </Suspense>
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