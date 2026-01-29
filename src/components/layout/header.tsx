"use client";

import Link from "next/link";
import {
  Menu,
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  FileText,
  Unplug,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Icons } from "@/components/icons";
import { UserNav } from "./user-nav";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/generate", icon: FilePlus2, label: "Generate" },
  { href: "/test-cases", icon: ClipboardList, label: "Test Cases" },
  { href: "/reports", icon: FileText, label: "Reports" },
  { href: "/integrations", icon: Unplug, label: "Integrations" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function Header() {
  const pathname = usePathname();
  return (
    <header className="flex h-16 items-center gap-4 border-b bg-card px-4 lg:hidden">
      <Sheet>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>
              <Link
                href="#"
                className="mb-4 flex items-center gap-2 text-lg font-semibold"
              >
                <Icons.Logo />
              </Link>
            </SheetTitle>
            <SheetDescription className="sr-only">
              Main navigation menu
            </SheetDescription>
          </SheetHeader>
          <nav className="grid gap-4 text-lg font-medium">
            {navItems.map((item) => (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                    pathname === item.href
                      ? "bg-muted text-primary"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              </SheetClose>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
      <div className="flex w-full items-center justify-end">
        <UserNav />
      </div>
    </header>
  );
}
