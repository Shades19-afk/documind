"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth/context";
import { UserMenu } from "@/components/auth/user-menu";

export function EditorialActions() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        className="actions auth-placeholder"
        role="status"
        aria-label="Checking your account"
      >
        <span />
        <span />
      </div>
    );
  }

  if (user) {
    return (
      <div className="actions public-actions">
        <Link className="btn" href="/dashboard">
          Open workspace
        </Link>
        <UserMenu publicPage />
      </div>
    );
  }

  return (
    <div className="actions public-actions">
      <Link href="/auth/login">Sign in</Link>
      <Link className="btn" href="/auth/signup">
        Get started
      </Link>
    </div>
  );
}
