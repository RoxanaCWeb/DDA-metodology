import { Bell, Moon, Sun } from "lucide-react";
import { useAuth } from "@/core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";

interface HeaderProps {
  title: string;
  breadcrumbs?: { label: string; href?: string }[];
}

export function Header({ title, breadcrumbs }: HeaderProps) {
  const { user } = useAuth();
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <header className="h-16 bg-[hsl(var(--color-background))] border-b border-[hsl(var(--color-border))] flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex flex-col">
        {breadcrumbs && (
          <div className="text-xs text-[hsl(var(--color-muted-foreground))] flex gap-1">
            {breadcrumbs.map((crumb, i) => (
              <span key={i}>
                {crumb.href ? (
                  <a
                    href={crumb.href}
                    className="hover:text-[hsl(var(--color-primary))]"
                  >
                    {crumb.label}
                  </a>
                ) : (
                  crumb.label
                )}
                {i < breadcrumbs.length - 1 && " / "}
              </span>
            ))}
          </div>
        )}
        <h1 className="text-xl font-semibold">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={toggleTheme}>
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </Button>

        <Button variant="ghost" size="icon" className="relative">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[hsl(var(--color-destructive))] rounded-full" />
        </Button>

        <div className="flex items-center gap-2 pl-3 border-l border-[hsl(var(--color-border))]">
          <Avatar>
            <AvatarFallback>{user?.initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium">{user?.name}</span>
            <span className="text-xs text-[hsl(var(--color-muted-foreground))] uppercase">
              {user?.role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
