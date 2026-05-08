import { createFileRoute, Link } from "@tanstack/react-router";
import { Wallet, Users, TrendingUp, Bell, Plus, ShoppingBag, BarChart3, Send, ArrowUpRight, ArrowDownRight, Loader2 } from "lucide-react";
import { useDashboard } from "@/lib/queries";
import { useAuth } from "@/lib/auth-context";
import { brl, formatDateTime } from "@/lib/format";
import { PageHeader, StatCard, SectionTitle, EmptyState } from "@/components/ui-bits";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/app/")({ component: HomePage });

function HomePage() {
  const { user } = useAuth();
  const { data, isLoading } = useDashboard();
  const [storeName, setStoreName] = useState("");

  useEffect(() => {
    if (user) supabase.from("profiles").select("store_name,full_name").eq("id", user.id).single()
      .then(({ data }) => setStoreName(data?.store_name || data?.full_name || ""));
  }, [user]);

  return (
    <div className="animate-fade-up">
      <div className="bg-gradient-hero text-primary-foreground px-5 pt-10 pb-20 rounded-b-[2rem] shadow-elegant relative">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-xs font-medium">Olá 👋</p>
            <h1 className="text-xl font-bold">{storeName || "Meu comércio"}</h1>
          </div>
          <Link to="/app/cobrancas" className="h-10 w-10 rounded-full bg-white/15 backdrop-blur flex items-center justify-center">
            <Bell className="h-5 w-5" />
          </Link>
        </div>

        <div className="mt-6 bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/15">
          <div className="text-xs text-white/80 font-medium">Total a receber</div>
          <div className="text-3xl font-bold mt-1">{brl(data?.toReceive || 0)}</div>
          <div className="flex items-center gap-1 text-xs text-white/80 mt-1">
            <Users className="h-3.5 w-3.5" /> {data?.debtorsCount || 0} clientes devendo
          </div>
        </div>
      </div>

      <div className="px-5 -mt-12 grid grid-cols-2 gap-3 relative z-10">
        <StatCard label="Recebido hoje" value={brl(data?.receivedToday || 0)} icon={<TrendingUp className="h-4 w-4" />} tone="success" />
        <StatCard label="Clientes" value={data?.totalCustomers || 0} icon={<Users className="h-4 w-4" />} />
      </div>

      <SectionTitle>Atalhos</SectionTitle>
      <div className="px-5 grid grid-cols-4 gap-2">
        <Shortcut to="/app/fiado/novo" icon={<Plus />} label="Novo fiado" />
        <Shortcut to="/app/pdv" icon={<ShoppingBag />} label="PDV" />
        <Shortcut to="/app/cobrancas" icon={<Send />} label="Cobranças" />
        <Shortcut to="/app/relatorios" icon={<BarChart3 />} label="Relatórios" />
      </div>

      <SectionTitle>Últimas movimentações</SectionTitle>
      <div className="px-5 space-y-2">
        {isLoading && <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
        {!isLoading && (data?.recent.length || 0) === 0 && (
          <EmptyState icon={<Wallet className="h-6 w-6" />} title="Nada por aqui ainda" description="Registre seu primeiro fiado ou venda no PDV." />
        )}
        {data?.recent.map((m: any) => (
          <div key={`${m.kind}-${m.id}`} className="bg-card rounded-2xl p-3.5 shadow-soft flex items-center gap-3">
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${m.kind === "payment" ? "bg-success/15 text-success" : "bg-warning/15 text-warning-foreground"}`}>
              {m.kind === "payment" ? <ArrowDownRight className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">{m.kind === "payment" ? "Pagamento recebido" : `Venda · ${m.payment_method}`}</div>
              <div className="text-xs text-muted-foreground">{formatDateTime(m.created_at)}</div>
            </div>
            <div className={`font-bold text-sm ${m.kind === "payment" ? "text-success" : ""}`}>
              {m.kind === "payment" ? "+" : ""}{brl(Number(m.kind === "payment" ? m.amount : m.total))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Shortcut({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-1.5 bg-card rounded-2xl py-3 shadow-soft active:scale-95 transition">
      <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">{icon}</div>
      <span className="text-[11px] font-medium text-center leading-tight">{label}</span>
    </Link>
  );
}
