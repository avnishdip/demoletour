"use client";

import type { ReactNode } from "react";
import { Sidebar, SidebarProps } from "./sidebar";

type AppLayoutProps = SidebarProps & {
  children: ReactNode;
};

export function AppLayout({ role, orgName, children }: AppLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50">
      <Sidebar role={role} orgName={orgName} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
