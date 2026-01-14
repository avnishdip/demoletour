import type { ReactNode } from "react";
import { ClientLayout } from "@/components/layout";

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return <ClientLayout role="operator">{children}</ClientLayout>;
}
