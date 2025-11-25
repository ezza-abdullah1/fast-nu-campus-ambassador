import { useState, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import {
  Home,
  MessageSquare,
  FolderOpen,
  Map,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useUserRole } from "@/hooks/useUserRole";

const navigationItems = [
  { name: "Dashboard", path: "/", icon: Home, authRequired: false },
  { name: "Chat", path: "/chat", icon: MessageSquare, authRequired: false },
  { name: "Resources", path: "/resources", icon: FolderOpen, authRequired: true },
  { name: "Campus Map", path: "/map", icon: Map, authRequired: false },
  { name: "Admin", path: "/admin", icon: Settings, adminOnly: true },
];

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAdmin, loading } = useUserRole();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Filter navigation items based on auth state and role
  const visibleNavItems = navigationItems.filter((item) => {
    if ((item as any).adminOnly) return isAdmin;
    if (item.authRequired) return !!user;
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="container mx-auto flex items-center justify-between p-4">
          <Link to="/" className="text-lg font-semibold">
            FSPM
          </Link>

          <nav className="hidden md:flex space-x-4">
            {visibleNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded hover:bg-muted",
                  location.pathname === item.path ? "bg-muted" : ""
                )}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>

          <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button>Menu</Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col space-y-2">
                  {visibleNavItems.map((item) => (
                    <Link key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)}>
                      {item.name}
                    </Link>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4">
        <Outlet />
      </main>
    </div>
  );
}