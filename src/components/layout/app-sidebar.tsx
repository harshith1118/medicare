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
              <Link href={item.href} legacyBehavior passHref>
                <SidebarMenuButton
                  isActive={pathname === item.href}
                  className="w-full justify-start"
                >
                  <item.icon className="mr-2 h-5 w-5" />
                  {item.label}
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
           <SidebarMenuItem>
              <Link href="/settings" legacyBehavior passHref>
                <SidebarMenuButton
                  isActive={pathname === '/settings'}
                  className="w-full justify-start"
                >
                  <Settings className="mr-2 h-5 w-5" />
                  Settings
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
        </SidebarMenu>
        <div className="mt-4 p-2">
            <UserNav />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
