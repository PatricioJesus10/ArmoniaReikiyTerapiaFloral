import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, requireSupabase, supabase } from "@/lib/supabase";

interface SignUpDetails {
  fullName: string;
  phone: string;
  email: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  initializationError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (details: SignUpDetails) => Promise<void>;
  verifySignupOtp: (email: string, token: string) => Promise<void>;
  resendSignupOtp: (email: string) => Promise<void>;
  sendQuoteOtp: (email: string) => Promise<void>;
  verifyQuoteOtp: (
    email: string,
    token: string,
    expectedUserId?: string,
  ) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "No se pudo comprobar la sesión de Supabase.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [initializationError, setInitializationError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setLoading(false);
      setInitializationError(null);
    });

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setInitializationError(error.message);
        else setUser(data.session?.user ?? null);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setInitializationError(errorMessage(error));
        setLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await requireSupabase().auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  }, []);

  const signUp = useCallback(async (details: SignUpDetails) => {
    const client = requireSupabase();
    const { data, error } = await client.auth.signUp({
      email: details.email,
      password: details.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: details.fullName,
          phone: details.phone,
        },
      },
    });
    if (error) throw error;

    if (data.session) {
      const { error: signOutError } = await client.auth.signOut();
      if (signOutError) throw signOutError;
      throw new Error("EMAIL_CONFIRMATION_REQUIRED");
    }
  }, []);

  const verifySignupOtp = useCallback(async (email: string, token: string) => {
    const { error } = await requireSupabase().auth.verifyOtp({
      email,
      token,
      type: "email",
    });
    if (error) throw error;
  }, []);

  const resendSignupOtp = useCallback(async (email: string) => {
    const { error } = await requireSupabase().auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
  }, []);

  const sendQuoteOtp = useCallback(async (email: string) => {
    const { error } = await requireSupabase().auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    if (error) throw error;
  }, []);

  const verifyQuoteOtp = useCallback(
    async (email: string, token: string, expectedUserId?: string) => {
      const { data, error } = await requireSupabase().auth.verifyOtp({
        email,
        token,
        type: "email",
      });
      if (error) throw error;
      if (
        !data.session ||
        !data.user ||
        data.user.email?.toLowerCase() !== email.trim().toLowerCase() ||
        (expectedUserId && data.user.id !== expectedUserId)
      ) {
        throw new Error("La verificación no corresponde al correo indicado.");
      }
    },
    [],
  );

  const signOut = useCallback(async () => {
    const { error } = await requireSupabase().auth.signOut();
    if (error) throw error;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      configured: isSupabaseConfigured,
      initializationError,
      signIn,
      signUp,
      verifySignupOtp,
      resendSignupOtp,
      sendQuoteOtp,
      verifyQuoteOtp,
      signOut,
    }),
    [
      user,
      loading,
      initializationError,
      signIn,
      signUp,
      verifySignupOtp,
      resendSignupOtp,
      sendQuoteOtp,
      verifyQuoteOtp,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider.");
  }
  return context;
}
