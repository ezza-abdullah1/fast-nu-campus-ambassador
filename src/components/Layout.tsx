import { useState, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import {
  Home,
  MessageSquare,
  FolderOpen,
  Map,
  Menu,
  X,
  LogIn,
  Bell,
  User,
  GraduationCap,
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
import logoImage from "@/assets/logo.png";

const navigationItems = [
  { name: "Dashboard", path: "/", icon: Home },
  { name: "Chat", path: "/chat", icon: MessageSquare },
  { name: "Resources", path: "/resources", icon: FolderOpen },
  { name: "Explore", path: "/map", icon: Map },
];

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col w-full bg-background">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center px-6 md:px-8 w-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-12 h-12 rounded-full bg-[#1e3a5f] flex items-center justify-center shadow-md">
              <img
                src={logoImage}
                alt="FAST NUCES Lahore"
                className="w-10 h-10 rounded-full object-cover"
                onError={(e) => {
                  // Fallback to icon if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent && !parent.querySelector('.fallback-icon')) {
                    parent.innerHTML = '<div class="fallback-icon text-white font-bold text-lg">F</div>';
                  }
                }}
                onLoad={(e) => {
                  // Hide background if image loads successfully
                  const target = e.target as HTMLImageElement;
                  const parent = target.parentElement;
                  if (parent) {
                    parent.style.backgroundColor = 'transparent';
                  }
                }}
              />
            </div>
            <span className="font-bold text-xl hidden sm:inline-block">FAST Advisor</span>
          </Link>

          {/* Desktop Navigation - Centered */}
          <nav className="hidden md:flex items-center gap-1 flex-1 justify-center mx-8">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-medium text-sm",
                    "hover:bg-muted",
                    isActive
                      ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex text-muted-foreground hover:text-foreground"
            >
              <Bell className="h-5 w-5" />
            </Button>

            <Link to="/auth" className="hidden md:block">
              <Button size="sm" className="bg-[#1e3a5f] hover:bg-[#152a45] shadow-sm">
                <LogIn className="h-4 w-4 mr-2" />
                Login
              </Button>
            </Link>

            {/* Mobile Menu Button */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#1e3a5f] flex items-center justify-center">
                      <img
                        src={logoImage}
                        alt="FAST NUCES Lahore"
                        className="w-7 h-7 rounded-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent && !parent.querySelector('.fallback-icon')) {
                            parent.innerHTML = '<div class="fallback-icon text-white font-bold text-sm">F</div>';
                          }
                        }}
                        onLoad={(e) => {
                          const target = e.target as HTMLImageElement;
                          const parent = target.parentElement;
                          if (parent) {
                            parent.style.backgroundColor = 'transparent';
                          }
                        }}
                      />
                    </div>
                    FAST Advisor
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-6 space-y-2">
                  {navigationItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                          "hover:bg-muted",
                          isActive &&
                            "bg-primary text-primary-foreground hover:bg-primary/90"
                        )}
                      >
                        <Icon className="h-5 w-5" />
                        <span className="font-medium">{item.name}</span>
                      </Link>
                    );
                  })}
                  <div className="pt-4 border-t">
                    <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                      <Button className="w-full bg-[#1e3a5f] hover:bg-[#152a45]">
                        <LogIn className="h-4 w-4 mr-2" />
                        Student Login
                      </Button>
                    </Link>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer - Hidden on Chat page */}
      {location.pathname !== "/chat" && (
        <footer className="w-full border-t bg-background py-4">
          <div className="px-6 md:px-8">
            <p className="text-sm text-muted-foreground text-center">
              © FAST Advisor
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
