import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, Loader2, Banknote, CreditCard, Smartphone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useCustomer } from "@/lib/queries";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/pagamento/$id")({ component: Pagamento });

const methods = [
  { id: "cash", label: "Dinheiro", icon: Banknote },
  { id: "pix", label: "PIX", icon: Smartphone },
  { id: "card", label: "Cartão", icon: CreditCard },
] as const;

function Pagamento() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data } = useCustomer(id);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"cash" | "pix" | "card">("cash");
  const [loading, setLoading] = useState(false);

  const value = parseFloat(amount.replace(",", ".")) || 0;
  const remaining = Math.max(0, (data?.debt || 0) - value);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!value || value <= 0) return toast.error("Valor inválido");
    setLoading(true);
    const { error } = await supabase.from("payments").insert({
      user_id: user.id, customer_id: id, amount: value, method,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Pagamento registrado");
    qc.invalidateQueries();
    nav({ to: "/app/clientes/$id", params: { id } });
  };

  return (
    <div className="animate-fade-up">
      <div className="bg-gradient-hero text-primary-foreground px-5 pt-10 pb-8 rounded-b-[2rem] shadow-elegant">
        <Link to="/app/clientes/$id" params={{ id }} className="inline-flex items-center gap-1 text-white/80 text-sm mb-2"><ChevronLeft className="h-4 w-4" /> Voltar</Link>
        <h1 className="text-2xl font-bold">Receber pagamento</h1>
        {data && <p className="text-white/80 text-sm mt-1">{data.customer?.name} · dívida {brl(data.debt)}</p>}
      </div>

      <form onSubmit={submit} className="px-5 mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label>Valor pago *</Label>
          <Input required inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" className="h-16 rounded-xl text-2xl font-bold text-center" />
        </div>

        <div className="space-y-1.5">
          <Label>Forma de pagamento</Label>
          <div className="grid grid-cols-3 gap-2">
            {methods.map((m) => (
              <button key={m.id} type="button" onClick={() => setMethod(m.id)} className={cn(
                "flex flex-col items-center gap-1 rounded-xl p-3 border-2 transition",
                method === m.id ? "border-primary bg-primary/5" : "border-border bg-card"
              )}>
                <m.icon className={cn("h-5 w-5", method === m.id ? "text-primary" : "text-muted-foreground")} />
                <span className="text-xs font-medium">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-muted rounded-xl p-4 flex items-center justify-between">
          <span className="text-sm font-medium">Saldo restante</span>
          <span className={cn("font-bold", remaining === 0 ? "text-success" : "text-destructive")}>{brl(remaining)}</span>
        </div>

        <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground font-semibold">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmar pagamento"}
        </Button>
      </form>
    </div>
  );
}
