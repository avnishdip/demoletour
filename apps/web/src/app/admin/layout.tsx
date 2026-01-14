import type { ReactNode } from "react";
import { ClientLayout } from "@/components/layout";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <ClientLayout role="admin">{children}</ClientLayout>;
}
