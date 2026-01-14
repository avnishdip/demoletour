"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import {
  LayoutDashboard,
  FileUp,
  ClipboardList,
  Building2,
  Plus,
  Truck,
  Menu,
  X,
  LogOut,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

export type SidebarProps = {
  role: "admin" | "operator" | "company";
  orgName?: string;
};

const navItems: Record<string, NavItem[]> = {
  admin: [
    { label: "Dashboard", href: "/admin", icon: <LayoutDashboard size={20} /> },
    { label: "Imports", href: "/admin/imports", icon: <FileUp size={20} /> },
    { label: "Bookings", href: "/admin/bookings", icon: <ClipboardList size={20} /> },
    { label: "Companies", href: "/admin/companies", icon: <Building2 size={20} /> },
  ],
  operator: [
    { label: "Dashboard", href: "/operator", icon: <LayoutDashboard size={20} /> },
    { label: "New Booking", href: "/operator/new", icon: <Plus size={20} /> },
    { label: "My Bookings", href: "/operator/bookings", icon: <ClipboardList size={20} /> },
  ],
  company: [
    { label: "Dashboard", href: "/company", icon: <LayoutDashboard size={20} /> },
    { label: "Assignments", href: "/company/bookings", icon: <ClipboardList size={20} /> },
    { label: "Fleet", href: "/company/fleet", icon: <Truck size={20} /> },
  ],
};

const roleLabels: Record<string, string> = {
  admin: "Admin",
  operator: "Operator",
  company: "Vehicle Co.",
};

export function Sidebar({ role, orgName }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const items = navItems[role] || [];

  const isActive = (href: string) => {
    if (href === `/${role}`) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={clsx(
        "flex h-screen flex-col border-r bg-white transition-all duration-200",
        collapsed ? "w-16" : "w-56"
      )}
    >
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b px-4">
        {!collapsed && (
          <span className="font-semibold text-zinc-900">Le Tour Moris</span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
        >
          {collapsed ? <Menu size={20} /> : <X size={20} />}
        </button>
      </div>

      {/* Role badge */}
      <div className={clsx("border-b px-4 py-3", collapsed && "px-2")}>
        {collapsed ? (
          <div className="flex justify-center">
            <span className="rounded bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600">
              {roleLabels[role].charAt(0)}
            </span>
          </div>
        ) : (
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-zinc-400">
              {roleLabels[role]}
            </div>
            {orgName && (
              <div className="mt-0.5 truncate text-sm text-zinc-700">{orgName}</div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={clsx(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  collapsed && "justify-center px-2",
                  isActive(item.href)
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                )}
                title={collapsed ? item.label : undefined}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t p-2">
        <Link
          href="/login"
          className={clsx(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900",
            collapsed && "justify-center px-2"
          )}
          title={collapsed ? "Switch account" : undefined}
        >
          <LogOut size={20} />
          {!collapsed && <span>Switch account</span>}
        </Link>
      </div>
    </aside>
  );
}
