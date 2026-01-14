"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Building2, Shield, Truck } from "lucide-react";
import clsx from "clsx";

type DevProfile = {
  userId: string;
  orgId?: string;
  orgType?: string;
  orgName?: string;
  roles: string[];
};

const presets: { key: string; label: string; icon: React.ReactNode; profile: DevProfile; path: string }[] = [
  {
    key: "admin",
    label: "Platform Admin",
    icon: <Shield size={24} />,
    profile: {
      userId: "user_admin_demo",
      orgType: "PLATFORM",
      orgName: "Le Tour Moris",
      roles: ["PLATFORM_ADMIN"],
    },
    path: "/admin",
  },
  {
    key: "operator",
    label: "Tour Operator",
    icon: <Building2 size={24} />,
    profile: {
      userId: "user_operator_demo",
      orgId: "org_operator_demo",
      orgType: "TOUR_OPERATOR",
      orgName: "Demo Tours",
      roles: ["OPERATOR_AGENT"],
    },
    path: "/operator",
  },
  {
    key: "company",
    label: "Vehicle Company",
    icon: <Truck size={24} />,
    profile: {
      userId: "user_company_demo",
      orgId: "org_company_demo",
      orgType: "VEHICLE_COMPANY",
      orgName: "Demo Transport Co.",
      roles: ["COMPANY_ADMIN"],
    },
    path: "/company",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = (preset: (typeof presets)[0]) => {
    setSelected(preset.key);
    setLoading(true);
    localStorage.setItem("ltm_dev_profile", JSON.stringify(preset.profile));

    // Small delay for visual feedback
    setTimeout(() => {
      router.push(preset.path);
    }, 300);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-zinc-900">Le Tour Moris</h1>
          <p className="mt-2 text-sm text-zinc-500">Select a demo account to continue</p>
        </div>

        {/* Role cards */}
        <div className="space-y-3">
          {presets.map((preset) => (
            <button
              key={preset.key}
              onClick={() => handleLogin(preset)}
              disabled={loading}
              className={clsx(
                "flex w-full items-center gap-4 rounded-lg border bg-white p-4 text-left transition-all",
                "hover:border-zinc-300 hover:shadow-sm",
                "focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2",
                "disabled:cursor-not-allowed disabled:opacity-50",
                selected === preset.key && "border-zinc-900 ring-2 ring-zinc-900"
              )}
            >
              <div
                className={clsx(
                  "rounded-lg p-3",
                  preset.key === "admin" && "bg-violet-100 text-violet-600",
                  preset.key === "operator" && "bg-blue-100 text-blue-600",
                  preset.key === "company" && "bg-emerald-100 text-emerald-600"
                )}
              >
                {preset.icon}
              </div>
              <div className="flex-1">
                <div className="font-medium text-zinc-900">{preset.label}</div>
                <div className="text-sm text-zinc-500">{preset.profile.orgName}</div>
              </div>
              {selected === preset.key && loading && (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
              )}
            </button>
          ))}
        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-zinc-400">
          Demo mode — headers-based authentication
        </p>
      </div>
    </main>
  );
}
