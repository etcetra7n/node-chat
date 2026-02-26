import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, Network, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/people", label: "People Graph", icon: Users },
    { href: "/interests", label: "Interest Graph", icon: Network },
    { href: "/profile", label: "My Profile", icon: UserIcon },
  ];

  return (
    <nav className="hidden md:flex flex-col w-64 border-r border-border bg-card/30 backdrop-blur-xl h-screen sticky top-0">
      <div className="p-6 border-b border-border/50">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-display">
          Nexus
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Social Graph Explorer</p>
      </div>

      <div className="flex-1 py-6 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 cursor-pointer group",
                  isActive 
                    ? "bg-primary/10 text-primary font-medium shadow-[0_0_15px_-5px_var(--primary)]" 
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                <span>{item.label}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary p-[1px]">
            <img 
              src={user?.profileImageUrl || `https://ui-avatars.com/api/?name=${user?.username}&background=0D0D0D&color=fff`} 
              alt={user?.username || "User"} 
              className="w-full h-full rounded-full object-cover bg-background"
            />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate text-foreground">{user?.firstName || user?.username}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start text-muted-foreground hover:text-destructive hover:border-destructive/50 hover:bg-destructive/10 transition-colors"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </nav>
  );
}

export function MobileNav() {
  const [location] = useLocation();
  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard },
    { href: "/people", icon: Users },
    { href: "/interests", icon: Network },
    { href: "/profile", icon: UserIcon },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-card/90 backdrop-blur-xl border-t border-border flex items-center justify-around px-4 z-50">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location === item.href;
        
        return (
          <Link key={item.href} href={item.href}>
            <div className={cn(
              "p-2 rounded-full transition-all duration-200",
              isActive ? "text-primary bg-primary/10" : "text-muted-foreground"
            )}>
              <Icon className="w-6 h-6" />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
