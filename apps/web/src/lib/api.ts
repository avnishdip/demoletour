type DevProfile = {
  userId: string;
  orgId?: string;
  orgType?: string;
  roles?: string[];
};

function baseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
}

function devHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const profile: DevProfile = JSON.parse(localStorage.getItem("ltm_dev_profile") ?? "{}");
  if (!profile?.userId) return {};
  return {
    "x-dev-user-id": profile.userId,
    "x-dev-org-id": profile.orgId ?? "",
    "x-dev-org-type": profile.orgType ?? "",
    "x-dev-roles": (profile.roles ?? []).join(",")
  };
}

export async function apiGet(path: string) {
  const res = await fetch(`${baseUrl()}${path}`, { headers: devHeaders(), cache: "no-store" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function apiPost(path: string, body: unknown) {
  const res = await fetch(`${baseUrl()}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...devHeaders() },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

