"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Calendar,
  BarChart3,
  Sparkles,
  Bot,
  User,
  Settings,
  X,
  Magnet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

const mainNavItems = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Applications", href: "/applications", icon: Briefcase },
  { title: "Documents", href: "/documents", icon: FileText },
  { title: "Calendar", href: "/calendar", icon: Calendar },
  { title: "Analytics", href: "/analytics", icon: BarChart3 },
];

const aiNavItems = [
  { title: "Resume AI", href: "/ai/resume", icon: Sparkles },
  { title: "Cover Letter AI", href: "/ai/cover-letter", icon: FileText },
];

const automationNavItems = [
  { title: "Automation", href: "/automation", icon: Bot },
];

const settingsNavItems = [
  { title: "Profile", href: "/profile", icon: User },
  { title: "Settings", href: "/settings", icon: Settings },
];

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const pathname = usePathname();

  const NavItem = ({
    item,
  }: {
    item: { title: string; href: string; icon: React.ElementType };
  }) => {
    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
    const Icon = item.icon;

    return (
      <Link
        href={item.href}
        onClick={onClose}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
          isActive
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-accent hover:text-foreground"
        )}
      >
        <Icon className="h-5 w-5" />
        <span>{item.title}</span>
      </Link>
    );
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b px-4 py-4">
          <SheetTitle className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <Magnet className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold gradient-text">Job Magnet</span>
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="flex flex-col gap-1">
            {/* Main Navigation */}
            {mainNavItems.map((item) => (
              <NavItem key={item.href} item={item} />
            ))}

            <Separator className="my-4" />

            {/* AI Tools */}
            <span className="mb-2 px-3 text-xs font-semibold uppercase text-muted-foreground">
              AI Tools
            </span>
            {aiNavItems.map((item) => (
              <NavItem key={item.href} item={item} />
            ))}

            <Separator className="my-4" />

            {/* Automation */}
            <span className="mb-2 px-3 text-xs font-semibold uppercase text-muted-foreground">
              Automation
            </span>
            {automationNavItems.map((item) => (
              <NavItem key={item.href} item={item} />
            ))}

            <Separator className="my-4" />

            {/* Settings */}
            {settingsNavItems.map((item) => (
              <NavItem key={item.href} item={item} />
            ))}
          </nav>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
