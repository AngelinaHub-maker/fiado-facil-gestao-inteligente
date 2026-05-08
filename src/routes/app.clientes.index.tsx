import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Plus, Phone, Loader2 } from "lucide-react";
import { useState } from "react";
import { useCustomers } from "@/lib/queries";
import { brl, initials } from "@/lib/format";
import { PageHeader, EmptyState } from "@/components/ui-bits";
import { Input } from "@/components/ui/input";
import { Users } from "lucide-react";

export const Route = createFileRoute("/app/clientes/")({ component: ClientesPage });

function ClientesPage() {
  const { data, isLoading } = useCustomers();
  const [q, setQ] = useState("");
  const list = (data || []).filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || (c.phone || "").includes(q));

  return (
    <div className="animate-fade-up">
      <PageHeader title="Clientes" subtitle={`${data?.length || 0} cadastrados`} gradient />
      <div className="px-5 -mt-5 relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome ou telefone" className="pl-9 h-12 rounded-2xl bg-card shadow-soft border-0" />
        </div>
      </div>

      <div className="px-5 mt-4 space-y-2">
        {isLoading && <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
        {!isLoading && list.length === 0 && (
          <EmptyState icon={<Users className="h-6 w-6" />} title="Nenhum cliente" description="Cadastre seu primeiro cliente para começar." />
        )}
        {list.map((c) => {
          const overdue = c.lastSale && new Date(c.lastSale) < new Date(Date.now() - 30 * 86400000) && c.debt > 0;
          return (
            <Link key={c.id} to="/app/clientes/$id" params={{ id: c.id }} className="bg-card rounded-2xl p-3.5 shadow-soft flex items-center gap-3 active:scale-[0.98] transition">
              <div className="h-12 w-12 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center font-bold">
                {initials(c.name) || "?"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{c.name}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  {c.phone && <><Phone className="h-3 w-3" /> {c.phone}</>}
                </div>
              </div>
              <div className="text-right">
                <div className={`font-bold text-sm ${c.debt > 0 ? "text-destructive" : "text-success"}`}>{brl(c.debt)}</div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  c.debt === 0 ? "bg-success/15 text-success" : overdue ? "bg-destructive/15 text-destructive" : "bg-warning/20 text-warning-foreground"
                }`}>
                  {c.debt === 0 ? "Em dia" : overdue ? "Atrasado" : "Pendente"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <Link to="/app/clientes/novo" className="fixed bottom-24 right-4 h-14 w-14 rounded-2xl bg-gradient-primary text-primary-foreground flex items-center justify-center shadow-elegant active:scale-95">
        <Plus className="h-6 w-6" />
      </Link>
    </div>
  );
}
