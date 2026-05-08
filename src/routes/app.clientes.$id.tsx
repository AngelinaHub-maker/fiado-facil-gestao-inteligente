import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, Phone, MessageCircle, Plus, Wallet, Loader2, Receipt } from "lucide-react";
import { useCustomer } from "@/lib/queries";
import { brl, formatDateTime, initials } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/clientes/$id")({ component: ClienteDetalhe });

function ClienteDetalhe() {
  const { id } = Route.useParams();
  const { data, isLoading } = useCustomer(id);

  if (isLoading || !data?.customer) {
    return <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }
  const c = data.customer;
  const phoneClean = (c.phone || "").replace(/\D/g, "");
  const wppMsg = encodeURIComponent(`Olá ${c.name}, tudo bem? Passando para lembrar do valor pendente de ${brl(data.debt)} no Fiado Fácil 😊`);
  const wppHref = phoneClean ? `https://wa.me/55${phoneClean}?text=${wppMsg}` : undefined;

  return (
    <div className="animate-fade-up">
      <div className="bg-gradient-hero text-primary-foreground px-5 pt-10 pb-16 rounded-b-[2rem] shadow-elegant">
        <Link to="/app/clientes" className="inline-flex items-center gap-1 text-white/80 text-sm mb-3"><ChevronLeft className="h-4 w-4" /> Voltar</Link>
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center text-2xl font-bold">{initials(c.name)}</div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold truncate">{c.name}</h1>
            {c.phone && <div className="text-white/80 text-sm flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {c.phone}</div>}
          </div>
        </div>
      </div>

      <div className="px-5 -mt-10 space-y-3">
        <div className="bg-card rounded-2xl p-5 shadow-elegant">
          <div className="text-xs text-muted-foreground font-medium">Total da dívida</div>
          <div className={`text-3xl font-bold mt-1 ${data.debt > 0 ? "text-destructive" : "text-success"}`}>{brl(data.debt)}</div>
          {data.lastPayment && <div className="text-xs text-muted-foreground mt-1">Último pagamento: {formatDateTime(data.lastPayment.created_at)} · {brl(Number(data.lastPayment.amount))}</div>}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link to="/app/pagamento/$id" params={{ id: c.id }}>
            <Button className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground gap-2"><Wallet className="h-4 w-4" /> Receber</Button>
          </Link>
          <Link to="/app/fiado/novo" search={{ customer: c.id } as any}>
            <Button variant="outline" className="w-full h-12 rounded-xl gap-2"><Plus className="h-4 w-4" /> Nova compra</Button>
          </Link>
        </div>

        {wppHref && (
          <a href={wppHref} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 h-12 rounded-xl bg-success text-success-foreground font-semibold shadow-soft">
            <MessageCircle className="h-4 w-4" /> Cobrar pelo WhatsApp
          </a>
        )}

        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mt-4">Histórico</h2>
        <div className="space-y-2 pb-6">
          {[
            ...data.sales.map((s: any) => ({ kind: "sale" as const, ...s })),
            ...data.payments.map((p: any) => ({ kind: "payment" as const, ...p })),
          ].sort((a, b) => b.created_at.localeCompare(a.created_at)).map((m: any) => (
            <div key={`${m.kind}-${m.id}`} className="bg-card rounded-2xl p-3.5 shadow-soft flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${m.kind === "payment" ? "bg-success/15 text-success" : "bg-primary/10 text-primary"}`}>
                {m.kind === "payment" ? <Wallet className="h-5 w-5" /> : <Receipt className="h-5 w-5" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{m.kind === "payment" ? `Pagamento (${m.method})` : `Venda fiada`}</div>
                <div className="text-xs text-muted-foreground">{formatDateTime(m.created_at)}</div>
              </div>
              <div className={`font-bold text-sm ${m.kind === "payment" ? "text-success" : ""}`}>
                {m.kind === "payment" ? "+" : ""}{brl(Number(m.kind === "payment" ? m.amount : m.total))}
              </div>
            </div>
          ))}
          {data.sales.length === 0 && data.payments.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">Nenhuma movimentação ainda</p>
          )}
        </div>
      </div>
    </div>
  );
}
