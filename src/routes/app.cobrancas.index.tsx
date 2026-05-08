import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, MessageCircle, Loader2 } from "lucide-react";
import { useCustomers } from "@/lib/queries";
import { brl, initials } from "@/lib/format";
import { EmptyState } from "@/components/ui-bits";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/app/cobrancas/")({ component: Cobrancas });

function Cobrancas() {
  const { data, isLoading } = useCustomers();
  const overdue = (data || []).filter((c) => c.debt > 0).sort((a, b) => b.debt - a.debt);

  return (
    <div className="animate-fade-up">
      <div className="bg-gradient-hero text-primary-foreground px-5 pt-10 pb-8 rounded-b-[2rem] shadow-elegant">
        <Link to="/app" className="inline-flex items-center gap-1 text-white/80 text-sm mb-2"><ChevronLeft className="h-4 w-4" /> Início</Link>
        <h1 className="text-2xl font-bold">Cobranças</h1>
        <p className="text-white/80 text-sm">{overdue.length} clientes pendentes · total {brl(overdue.reduce((a, c) => a + c.debt, 0))}</p>
      </div>

      <div className="px-5 mt-5 space-y-2">
        {isLoading && <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
        {!isLoading && overdue.length === 0 && (
          <EmptyState icon={<CheckCircle2 className="h-6 w-6 text-success" />} title="Tudo em dia! 🎉" description="Nenhum cliente com pendência no momento." />
        )}
        {overdue.map((c) => {
          const phoneClean = (c.phone || "").replace(/\D/g, "");
          const msg = encodeURIComponent(`Olá ${c.name}, tudo bem? Passando para lembrar do valor pendente de ${brl(c.debt)} no Fiado Fácil 😊`);
          const wpp = phoneClean ? `https://wa.me/55${phoneClean}?text=${msg}` : null;
          return (
            <div key={c.id} className="bg-card rounded-2xl p-3.5 shadow-soft flex items-center gap-3">
              <Link to="/app/clientes/$id" params={{ id: c.id }} className="h-12 w-12 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center font-bold shrink-0">
                {initials(c.name)}
              </Link>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{c.name}</div>
                <div className="text-destructive text-sm font-bold">{brl(c.debt)}</div>
              </div>
              {wpp ? (
                <a href={wpp} target="_blank" rel="noreferrer" className="h-10 px-3 rounded-xl bg-success text-success-foreground font-semibold text-xs flex items-center gap-1 shadow-soft active:scale-95">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              ) : (
                <span className="text-xs text-muted-foreground">Sem telefone</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
