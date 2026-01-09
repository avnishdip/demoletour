"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type DevProfile = {
  userId: string;
  orgId?: string;
  orgType?: string;
  roles: string[];
};

function preset(role: string | null): DevProfile {
  if (role === "admin") return { userId: "user_admin_demo", orgType: "PLATFORM", roles: ["PLATFORM_ADMIN"] };
  if (role === "company")
    return { userId: "user_company_demo", orgId: "org_company_demo", orgType: "VEHICLE_COMPANY", roles: ["COMPANY_ADMIN"] };
  return { userId: "user_operator_demo", orgId: "org_operator_demo", orgType: "TOUR_OPERATOR", roles: ["OPERATOR_AGENT"] };
}

export default function LoginPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const role = sp.get("role");
  const initial = useMemo(() => preset(role), [role]);
  const [profile, setProfile] = useState<DevProfile>(initial);

  const nextPath = role === "admin" ? "/admin/bookings" : role === "company" ? "/company/bookings" : "/operator/bookings";

  return (
    <main className="mx-auto max-w-xl p-6">
      <Card title="Dev login">
        <div className="grid gap-3 text-sm">
          <label className="grid gap-1">
            <span className="text-zinc-600">User ID</span>
            <input
              className="rounded-md border bg-white px-3 py-2"
              value={profile.userId}
              onChange={(e) => setProfile((p) => ({ ...p, userId: e.target.value }))}
            />
          </label>

          <label className="grid gap-1">
            <span className="text-zinc-600">Org ID</span>
            <input
              className="rounded-md border bg-white px-3 py-2"
              value={profile.orgId ?? ""}
              onChange={(e) => setProfile((p) => ({ ...p, orgId: e.target.value }))}
            />
          </label>

          <label className="grid gap-1">
            <span className="text-zinc-600">Org Type</span>
            <input
              className="rounded-md border bg-white px-3 py-2"
              value={profile.orgType ?? ""}
              onChange={(e) => setProfile((p) => ({ ...p, orgType: e.target.value }))}
            />
          </label>

          <label className="grid gap-1">
            <span className="text-zinc-600">Roles (comma separated)</span>
            <input
              className="rounded-md border bg-white px-3 py-2"
              value={profile.roles.join(",")}
              onChange={(e) =>
                setProfile((p) => ({ ...p, roles: e.target.value.split(",").map((r) => r.trim()).filter(Boolean) }))
              }
            />
          </label>

          <div className="flex gap-2 pt-2">
            <Button
              onClick={() => {
                localStorage.setItem("ltm_dev_profile", JSON.stringify(profile));
                router.push(nextPath);
              }}
            >
              Continue
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                localStorage.removeItem("ltm_dev_profile");
                router.push("/");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Card>
    </main>
  );
}

