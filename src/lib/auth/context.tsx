"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { clearDocumentQueryCache } from "@/lib/document-query";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const client = createBrowserSupabaseClient();
  const [loading, setLoading] = useState(() => Boolean(client));

  useEffect(() => {
    if (!client) {
      return;
    }

    let mounted = true;
    const currentUserId = { value: null as string | null };
    let authEventVersion = 0;
    const applySession = (session: Session | null) => {
      const nextUser = session?.user ?? null;
      const nextUserId = nextUser?.id ?? null;

      if (currentUserId.value !== nextUserId) {
        clearDocumentQueryCache();
        currentUserId.value = nextUserId;
      }

      setUser(nextUser);
      setLoading(false);
    };

    const { data: subscription } = client.auth.onAuthStateChange(
      (_event: string, session: Session | null) => {
        if (mounted) {
          authEventVersion += 1;
          applySession(session);
        }
      },
    );

    void (async () => {
      const versionAtStart = authEventVersion;
      try {
        const response = await client.auth.getSession();
        if (mounted && versionAtStart === authEventVersion) {
          applySession(response.data.session);
        }
      } catch (error) {
        if (mounted) {
          console.error("[auth] Unable to restore the current session.", error);
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [client]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn: async (email, password) => {
        if (!client) {
          throw new Error("Authentication is not configured.");
        }

        const response = await client.auth.signInWithPassword({ email, password });

        if (response.error) {
          throw response.error;
        }
      },
      signUp: async (email, password, displayName) => {
        if (!client) {
          throw new Error("Authentication is not configured.");
        }

        const response = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName ?? null,
            },
          },
        });

        if (response.error) {
          throw response.error;
        }
      },
      signOut: async () => {
        if (!client) {
          return;
        }

        const response = await client.auth.signOut();
        if (response.error) {
          throw response.error;
        }
        clearDocumentQueryCache();
      },
    }),
    [client, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
