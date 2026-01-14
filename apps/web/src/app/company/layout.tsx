import type { ReactNode } from "react";
import { ClientLayout } from "@/components/layout";

export default function CompanyLayout({ children }: { children: ReactNode }) {
  return <ClientLayout role="company">{children}</ClientLayout>;
}
