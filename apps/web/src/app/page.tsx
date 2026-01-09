import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Le Tour Moris (v1 demo)</h1>
        <p className="text-sm text-zinc-600">
          Use dev login to access Operator/Admin/Company dashboards.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Operator">
          <Link className="text-sm underline" href="/login?role=operator">
            Login as operator
          </Link>
        </Card>
        <Card title="Admin">
          <Link className="text-sm underline" href="/login?role=admin">
            Login as admin
          </Link>
        </Card>
        <Card title="Vehicle Company">
          <Link className="text-sm underline" href="/login?role=company">
            Login as vehicle company
          </Link>
        </Card>
      </div>
    </main>
  );
}

