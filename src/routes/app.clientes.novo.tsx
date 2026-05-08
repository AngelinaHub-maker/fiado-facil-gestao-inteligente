import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const Route = createFileRoute("/app/clientes/novo")({ component: NovoCliente });

function NovoCliente() {
  const nav = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("customers").insert({ user_id: user.id, name, phone: phone || null, notes: notes || null });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Cliente cadastrado");
    qc.invalidateQueries({ queryKey: ["customers-debt"] });
    nav({ to: "/app/clientes" });
  };

  return (
    <div className="animate-fade-up">
      <div className="bg-gradient-hero text-primary-foreground px-5 pt-10 pb-8 rounded-b-[2rem] shadow-elegant">
        <Link to="/app/clientes" className="inline-flex items-center gap-1 text-white/80 text-sm mb-2"><ChevronLeft className="h-4 w-4" /> Clientes</Link>
        <h1 className="text-2xl font-bold">Novo cliente</h1>
      </div>
      <form onSubmit={submit} className="px-5 mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label>Nome *</Label>
          <Input required value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-xl" placeholder="Maria Silva" />
        </div>
        <div className="space-y-1.5">
          <Label>Telefone (WhatsApp)</Label>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-12 rounded-xl" placeholder="(11) 99999-9999" />
        </div>
        <div className="space-y-1.5">
          <Label>Observações</Label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="rounded-xl" rows={3} />
        </div>
        <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground font-semibold">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar cliente"}
        </Button>
      </form>
    </div>
  );
}
