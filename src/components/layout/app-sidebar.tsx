"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  FileText,
  Unplug,
  Settings,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Icons } from "@/components/icons";
import { UserNav } from "./user-nav";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/generate", icon: FilePlus2, label: "Generate" },
  { href: "/test-cases", icon: ClipboardList, label: "Test Cases" },
  { href: "/reports", icon: FileText, label: "Reports" },
  { href: "/integrations", icon: Unplug, label: "Integrations" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar className="hidden lg:flex lg:flex-col lg:border-r">
      <SidebarHeader>
        <Link href="/dashboard">
          <Icons.Logo />
        </Link>
      </SidebarHeader>
      <SidebarContent className="flex-1">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                className="w-full justify-start"
              >
                <Link href={item.href}>
                  <item.icon className="mr-2 h-5 w-5" />
                  {item.label}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
           <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname === '/settings'}
                className="w-full justify-start"
              >
                <Link href="/settings">
                  <Settings className="mr-2 h-5 w-5" />
                  Settings
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
        <div className="mt-4 p-2">
            <UserNav />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
