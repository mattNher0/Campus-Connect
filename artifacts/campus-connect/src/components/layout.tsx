import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import { useGetUser } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  LayoutDashboard,
  Hash,
  MessageSquare,
  Users,
  LogOut,
  Menu,
  Sun,
  Moon,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { userId, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { data: user } = useGetUser(userId as number, {
    query: { enabled: !!userId },
  });

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/channels", label: "Channels", icon: Hash },
    { href: "/messages", label: "Messages", icon: MessageSquare },
    { href: "/people", label: "People", icon: Users },
  ];

  const NavLinks = () => (
    <div className="space-y-1">
      {navItems.map((item) => {
        const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant={isActive ? "secondary" : "ghost"}
              className={`w-full justify-start ${
                isActive ? "font-medium" : "text-muted-foreground font-normal"
              }`}
            >
              <item.icon className="mr-2 h-4 w-4" />
              {item.label}
            </Button>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Mobile Nav */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center font-serif italic text-lg shadow-sm">
            S
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-serif font-medium text-base">SDU Connect</span>
            <span className="text-[10px] text-muted-foreground">Southern Delta University</span>
          </div>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px] p-0 flex flex-col">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center font-serif italic text-lg shadow-sm">
                  S
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="font-serif font-medium text-lg">SDU Connect</span>
                  <span className="text-[10px] text-muted-foreground">Southern Delta University</span>
                </div>
              </div>
              <NavLinks />
            </div>
            <div className="mt-auto p-6 border-t space-y-1">
              <Button
                variant="ghost"
                className="w-full justify-start text-muted-foreground font-normal"
                onClick={toggleTheme}
              >
                {theme === "dark" ? (
                  <><Sun className="mr-2 h-4 w-4" /> Light mode</>
                ) : (
                  <><Moon className="mr-2 h-4 w-4" /> Dark mode</>
                )}
              </Button>
              <Link href="/profile">
                <Button variant="ghost" className="w-full justify-start h-auto py-3">
                  <Avatar className="h-8 w-8 mr-3">
                    <AvatarImage src={user?.avatarUrl || undefined} />
                    <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start text-sm">
                    <span className="font-medium">{user?.name}</span>
                    <span className="text-xs text-muted-foreground capitalize">{user?.role}</span>
                  </div>
                </Button>
              </Link>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 flex-col border-r bg-card/50">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center font-serif italic text-lg shadow-sm">
              S
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-serif font-medium text-lg tracking-tight">SDU Connect</span>
              <span className="text-[10px] text-muted-foreground">Southern Delta University</span>
            </div>
          </div>
          <NavLinks />
        </div>
        <div className="mt-auto p-4 border-t space-y-1">
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground font-normal"
            onClick={toggleTheme}
          >
            {theme === "dark" ? (
              <><Sun className="mr-2 h-4 w-4" /> Light mode</>
            ) : (
              <><Moon className="mr-2 h-4 w-4" /> Dark mode</>
            )}
          </Button>
          <Link href="/profile">
            <Button variant="ghost" className="w-full justify-start h-auto py-2">
              <Avatar className="h-8 w-8 mr-3">
                <AvatarImage src={user?.avatarUrl || undefined} />
                <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start text-sm overflow-hidden text-left">
                <span className="font-medium truncate w-full">{user?.name}</span>
                <span className="text-xs text-muted-foreground capitalize truncate w-full">{user?.role}</span>
              </div>
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
