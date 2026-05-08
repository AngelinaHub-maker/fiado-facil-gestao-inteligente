import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useCustomers } from "@/lib/queries";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { initials } from "@/lib/format";

export const Route = createFileRoute("/app/fiado/novo")({
  component: NovoFiado,
  validateSearch: (s: Record<string, unknown>) => ({ customer: (s.customer as string) || "" }),
});

function NovoFiado() {
  const search = Route.useSearch();
  const nav = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: customers } = useCustomers();
  const [customerId, setCustomerId] = useState(search.customer || "");
  const [q, setQ] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (search.customer) setCustomerId(search.customer); }, [search.customer]);

  const list = (customers || []).filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  const selected = customers?.find((c) => c.id === customerId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !customerId) return toast.error("Selecione um cliente");
    const total = parseFloat(amount.replace(",", "."));
    if (!total || total <= 0) return toast.error("Informe um valor válido");
    setLoading(true);
    const { data: sale, error } = await supabase.from("sales").insert({
      user_id: user.id, customer_id: customerId, total, payment_method: "fiado", status: "pending", notes: notes || null,
    }).select().single();
    if (error || !sale) { setLoading(false); return toast.error(error?.message || "Erro"); }
    await supabase.from("sale_items").insert({
      sale_id: sale.id, description: description || "Compra fiada", quantity: 1, unit_price: total, subtotal: total,
    });
    setLoading(false);
    toast.success("Fiado registrado");
    qc.invalidateQueries();
    nav({ to: "/app/clientes/$id", params: { id: customerId } });
  };

  return (
    <div className="animate-fade-up">
      <div className="bg-gradient-hero text-primary-foreground px-5 pt-10 pb-8 rounded-b-[2rem] shadow-elegant">
        <Link to="/app" className="inline-flex items-center gap-1 text-white/80 text-sm mb-2"><ChevronLeft className="h-4 w-4" /> Início</Link>
        <h1 className="text-2xl font-bold">Nova compra fiada</h1>
      </div>

      <form onSubmit={submit} className="px-5 mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label>Cliente *</Label>
          {selected ? (
            <div className="bg-card rounded-xl p-3 shadow-soft flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center font-bold">{initials(selected.name)}</div>
              <div className="flex-1 font-semibold">{selected.name}</div>
              <button type="button" onClick={() => setCustomerId("")} className="text-xs text-primary font-medium">Trocar</button>
            </div>
          ) : (
            <>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar cliente..." className="pl-9 h-12 rounded-xl" />
              </div>
              <div className="bg-card rounded-xl shadow-soft max-h-56 overflow-auto">
                {list.map((c) => (
                  <button type="button" key={c.id} onClick={() => setCustomerId(c.id)} className="w-full flex items-center gap-3 p-3 border-b border-border last:border-0 active:bg-muted">
                    <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">{initials(c.name)}</div>
                    <div className="text-sm font-medium">{c.name}</div>
                  </button>
                ))}
                {list.length === 0 && <div className="p-4 text-sm text-muted-foreground text-center">Nenhum cliente</div>}
              </div>
            </>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Produto / Descrição</Label>
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: 2 pães + 1 leite" className="h-12 rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label>Valor *</Label>
          <Input required inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" className="h-14 rounded-xl text-xl font-bold text-center" />
        </div>
        <div className="space-y-1.5">
          <Label>Observações</Label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="rounded-xl" />
        </div>

        <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground font-semibold">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar compra"}
        </Button>
      </form>
    </div>
  );
}
