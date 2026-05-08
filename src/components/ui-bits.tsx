import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title, subtitle, action, gradient = false,
}: { title: string; subtitle?: string; action?: ReactNode; gradient?: boolean }) {
  if (gradient) {
    return (
      <div className="bg-gradient-hero text-primary-foreground px-5 pt-10 pb-8 rounded-b-[2rem] shadow-elegant">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {subtitle && <p className="text-white/80 text-sm mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      </div>
    );
  }
  return (
    <div className="px-5 pt-8 pb-3 flex items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-muted-foreground text-sm mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label, value, icon, tone = "default",
}: { label: string; value: ReactNode; icon: ReactNode; tone?: "default" | "success" | "warning" | "danger" }) {
  const tones = {
    default: "bg-card",
    success: "bg-success/10",
    warning: "bg-warning/15",
    danger: "bg-destructive/10",
  };
  const iconTones = {
    default: "bg-primary/10 text-primary",
    success: "bg-success text-success-foreground",
    warning: "bg-warning text-warning-foreground",
    danger: "bg-destructive text-destructive-foreground",
  };
  return (
    <div className={cn("rounded-2xl p-4 shadow-soft border border-border/50", tones[tone])}>
      <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center mb-2", iconTones[tone])}>{icon}</div>
      <div className="text-xs text-muted-foreground font-medium">{label}</div>
      <div className="text-lg font-bold tracking-tight mt-0.5">{value}</div>
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-5 mt-6 mb-2">
      <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">{children}</h2>
      {action}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-5 text-center">
      <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-3 text-muted-foreground">{icon}</div>
      <h3 className="font-semibold">{title}</h3>
      {description && <p className="text-sm text-muted-foreground mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
