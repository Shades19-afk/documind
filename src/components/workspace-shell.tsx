"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Workspace } from "@/components/workspace";
import { useAuth } from "@/lib/auth/context";
import { useDocumentQuery } from "@/lib/document-query";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const isWorkspaceRoute =
    pathname === "/dashboard" || pathname === "/documents";
  const { documents, loadStudy } = useDocumentQuery(
    isWorkspaceRoute ? (user?.id ?? null) : null,
  );

  if (!isWorkspaceRoute) return children;

  return (
    <Workspace
      documents={documents}
      title={pathname === "/dashboard" ? "Dashboard" : "My Library"}
      onSearch={(query) => {
        if (query.trim()) void loadStudy();
      }}
    >
      {children}
    </Workspace>
  );
}
