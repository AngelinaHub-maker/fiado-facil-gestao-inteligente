import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Minus, ShoppingCart, Trash2, Loader2, Banknote, CreditCard, Smartphone, Wallet, Search, Package } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useProducts, useCustomers } from "@/lib/queries";
import { brl, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { EmptyState } from "@/components/ui-bits";

export const Route = createFileRoute("/app/pdv/")({ component: PDVPage });

type CartItem = { id: string; name: string; price: number; qty: number; emoji?: string | null };

function PDVPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: products, isLoading } = useProducts();
  const { data: customers } = useCustomers();
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [openProd, setOpenProd] = useState(false);
  const [openCheckout, setOpenCheckout] = useState(false);
  const [method, setMethod] = useState<"cash" | "pix" | "card" | "fiado">("cash");
  const [customerId, setCustomerId] = useState<string>("");
  const [saving, setSaving] = useState(false);

  // new product form
  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pEmoji, setPEmoji] = useState("📦");

  const filtered = (products || []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const total = useMemo(() => cart.reduce((a, i) => a + i.price * i.qty, 0), [cart]);
  const totalQty = cart.reduce((a, i) => a + i.qty, 0);

  const add = (p: any) => {
    setCart((c) => {
      const ex = c.find((i) => i.id === p.id);
      if (ex) return c.map((i) => i.id === p.id ? { ...i, qty: i.qty + 1 } : i);
      return [...c, { id: p.id, name: p.name, price: Number(p.price), qty: 1, emoji: p.emoji }];
    });
  };
  const inc = (id: string, d: number) => setCart((c) => c.flatMap((i) => i.id === id ? (i.qty + d <= 0 ? [] : [{ ...i, qty: i.qty + d }]) : [i]));
  const remove = (id: string) => setCart((c) => c.filter((i) => i.id !== id));

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const price = parseFloat(pPrice.replace(",", ".")) || 0;
    const { error } = await supabase.from("products").insert({ user_id: user.id, name: pName, price, emoji: pEmoji });
    if (error) return toast.error(error.message);
    toast.success("Produto adicionado");
    setPName(""); setPPrice(""); setPEmoji("📦"); setOpenProd(false);
    qc.invalidateQueries({ queryKey: ["products"] });
  };

  const finalize = async () => {
    if (!user || cart.length === 0) return;
    if (method === "fiado" && !customerId) return toast.error("Selecione um cliente");
    setSaving(true);
    const { data: sale, error } = await supabase.from("sales").insert({
      user_id: user.id,
      customer_id: method === "fiado" ? customerId : null,
      total,
      payment_method: method,
      status: method === "fiado" ? "pending" : "paid",
    }).select().single();
    if (error || !sale) { setSaving(false); return toast.error(error?.message || "Erro"); }
    await supabase.from("sale_items").insert(cart.map((i) => ({
      sale_id: sale.id, product_id: i.id, description: i.name, quantity: i.qty, unit_price: i.price, subtotal: i.price * i.qty,
    })));
    setSaving(false);
    toast.success(`Venda finalizada · ${brl(total)}`);
    setCart([]); setOpenCheckout(false); setCustomerId(""); setMethod("cash");
    qc.invalidateQueries();
  };

  return (
    <div className="animate-fade-up">
      <div className="bg-gradient-hero text-primary-foreground px-5 pt-10 pb-6 rounded-b-[2rem] shadow-elegant">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">PDV</h1>
            <p className="text-white/80 text-xs">Venda rápida</p>
          </div>
          <Sheet open={openProd} onOpenChange={setOpenProd}>
            <SheetTrigger asChild>
              <button className="h-10 px-3 rounded-xl bg-white/15 backdrop-blur text-sm font-semibold flex items-center gap-1"><Plus className="h-4 w-4" /> Produto</button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-3xl">
              <SheetHeader><SheetTitle>Novo produto</SheetTitle></SheetHeader>
              <form onSubmit={createProduct} className="mt-4 space-y-3">
                <div className="flex gap-2">
                  <Input value={pEmoji} onChange={(e) => setPEmoji(e.target.value)} className="w-16 h-12 text-center text-xl rounded-xl" maxLength={2} />
                  <Input required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Nome do produto" className="flex-1 h-12 rounded-xl" />
                </div>
                <Input required inputMode="decimal" value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="Preço" className="h-12 rounded-xl" />
                <Button type="submit" className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground">Salvar</Button>
              </form>
            </SheetContent>
          </Sheet>
        </div>

        <div className="mt-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/70" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar produto..." className="pl-9 h-11 rounded-xl bg-white/15 backdrop-blur border-white/20 placeholder:text-white/60 text-white" />
        </div>
      </div>

      <div className="px-5 mt-4">
        {isLoading && <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
        {!isLoading && filtered.length === 0 && (
          <EmptyState icon={<Package className="h-6 w-6" />} title="Sem produtos" description="Toque em + Produto para adicionar." />
        )}
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((p) => (
            <button key={p.id} onClick={() => add(p)} className="bg-card rounded-2xl p-3 shadow-soft text-left active:scale-95 transition border border-border/40">
              <div className="text-3xl mb-1">{p.emoji || "📦"}</div>
              <div className="font-semibold text-sm leading-tight">{p.name}</div>
              <div className="text-primary font-bold text-sm mt-1">{brl(Number(p.price))}</div>
            </button>
          ))}
        </div>
      </div>

      {cart.length > 0 && (
        <button onClick={() => setOpenCheckout(true)} className="fixed bottom-24 left-4 right-4 max-w-md mx-auto h-14 rounded-2xl bg-gradient-primary text-primary-foreground shadow-elegant px-4 flex items-center justify-between font-semibold">
          <span className="flex items-center gap-2"><ShoppingCart className="h-5 w-5" /> {totalQty} {totalQty === 1 ? "item" : "itens"}</span>
          <span>{brl(total)} →</span>
        </button>
      )}

      <Dialog open={openCheckout} onOpenChange={setOpenCheckout}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader><DialogTitle>Finalizar venda</DialogTitle></DialogHeader>
          <div className="space-y-3 max-h-60 overflow-auto">
            {cart.map((i) => (
              <div key={i.id} className="flex items-center gap-3">
                <div className="text-2xl">{i.emoji || "📦"}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{i.name}</div>
                  <div className="text-xs text-muted-foreground">{brl(i.price)}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => inc(i.id, -1)} className="h-7 w-7 rounded-full bg-muted flex items-center justify-center"><Minus className="h-3 w-3" /></button>
                  <span className="w-6 text-center font-semibold text-sm">{i.qty}</span>
                  <button onClick={() => inc(i.id, 1)} className="h-7 w-7 rounded-full bg-muted flex items-center justify-center"><Plus className="h-3 w-3" /></button>
                </div>
                <button onClick={() => remove(i.id)} className="text-destructive p-1"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="text-2xl font-bold">{brl(total)}</span>
          </div>

          <div>
            <Label className="text-xs">Forma de pagamento</Label>
            <div className="grid grid-cols-4 gap-1.5 mt-1.5">
              {[
                { id: "cash", label: "Dinheiro", icon: Banknote },
                { id: "pix", label: "PIX", icon: Smartphone },
                { id: "card", label: "Cartão", icon: CreditCard },
                { id: "fiado", label: "Fiado", icon: Wallet },
              ].map((m: any) => (
                <button key={m.id} onClick={() => setMethod(m.id)} className={cn(
                  "flex flex-col items-center gap-1 rounded-xl p-2 border-2 transition",
                  method === m.id ? "border-primary bg-primary/5" : "border-border"
                )}>
                  <m.icon className="h-4 w-4" />
                  <span className="text-[10px] font-medium">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {method === "fiado" && (
            <div>
              <Label className="text-xs">Cliente</Label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full h-11 rounded-xl border border-input bg-background px-3 mt-1.5 text-sm">
                <option value="">Selecione...</option>
                {(customers || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}

          <Button onClick={finalize} disabled={saving} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground font-semibold">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : `Confirmar venda · ${brl(total)}`}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
