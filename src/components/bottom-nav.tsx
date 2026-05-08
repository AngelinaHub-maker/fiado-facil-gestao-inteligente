import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Users, ShoppingBag, BarChart3, User } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { to: string; label: string; icon: typeof Home; exact?: boolean; primary?: boolean };
const items: NavItem[] = [
  { to: "/app", label: "Início", icon: Home, exact: true },
  { to: "/app/clientes", label: "Clientes", icon: Users },
  { to: "/app/pdv", label: "PDV", icon: ShoppingBag, primary: true },
  { to: "/app/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/app/perfil", label: "Perfil", icon: User },
];

export function BottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-xl border-t border-border safe-bottom">
      <div className="max-w-md mx-auto flex items-end justify-around px-2 pt-2 pb-1">
        {items.map((it) => {
          const active = it.exact ? path === it.to : path.startsWith(it.to);
          const Icon = it.icon;
          if (it.primary) {
            return (
              <Link key={it.to} to={it.to} className="flex flex-col items-center -mt-6">
                <div className={cn(
                  "h-14 w-14 rounded-2xl bg-gradient-primary text-primary-foreground flex items-center justify-center shadow-elegant transition-transform",
                  active && "scale-110"
                )}>
                  <Icon className="h-6 w-6" strokeWidth={2.4} />
                </div>
                <span className="text-[10px] mt-1 font-medium text-muted-foreground">{it.label}</span>
              </Link>
            );
          }
          return (
            <Link key={it.to} to={it.to} className="flex flex-col items-center gap-0.5 px-3 py-2 min-w-[56px]">
              <Icon className={cn("h-5 w-5 transition-colors", active ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("text-[10px] font-medium", active ? "text-primary" : "text-muted-foreground")}>{it.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
