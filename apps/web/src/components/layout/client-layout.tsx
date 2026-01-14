"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "./app-layout";

type ClientLayoutProps = {
  role: "admin" | "operator" | "company";
  children: ReactNode;
};

type UserProfile = {
  userId: string;
  orgId: string;
  orgType: string;
  roles: string[];
  orgName?: string;
};

export function ClientLayout({ role, children }: ClientLayoutProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("ltm_dev_profile");
    if (!stored) {
      router.push("/login");
      return;
    }

    try {
      const parsed = JSON.parse(stored) as UserProfile;
      setProfile(parsed);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-sm text-zinc-500">Loading...</div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <AppLayout role={role} orgName={profile.orgName}>
      {children}
    </AppLayout>
  );
}
