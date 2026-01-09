import Link from "next/link";
import type { ReactNode } from "react";

export default function CompanyLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <header className="border-b bg-white">
        <nav className="mx-auto flex max-w-5xl items-center justify-between p-4 text-sm">
          <div className="font-semibold">Vehicle Company</div>
          <div className="flex gap-4">
            <Link className="underline" href="/company/bookings">
              Bookings
            </Link>
            <Link className="underline" href="/company/fleet">
              Fleet
            </Link>
            <Link className="underline" href="/">
              Home
            </Link>
          </div>
        </nav>
      </header>
      {children}
    </div>
  );
}
