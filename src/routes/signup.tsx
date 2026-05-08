import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Wallet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({ component: SignupPage });

function SignupPage() {
  const nav = useNavigate();
  const [fullName, setFullName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: {
        emailRedirectTo: `${window.location.origin}/app`,
        data: { full_name: fullName, store_name: storeName },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Conta criada!");
    nav({ to: "/app" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-gradient-hero text-primary-foreground px-6 pt-12 pb-16 rounded-b-[2.5rem] shadow-elegant">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center"><Wallet className="h-6 w-6" /></div>
          <div>
            <h1 className="text-2xl font-bold">Criar conta</h1>
            <p className="text-white/80 text-xs">Comece grátis em 30 segundos</p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-6 -mt-10">
        <div className="bg-card rounded-3xl shadow-elegant p-6 animate-fade-up">
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Seu nome</Label>
              <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="João Silva" className="h-12 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label>Nome do estabelecimento</Label>
              <Input required value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="Mercadinho do João" className="h-12 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" className="h-12 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label>Senha</Label>
              <Input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" className="h-12 rounded-xl" />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground font-semibold">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Criar conta"}
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            Já tem conta? <Link to="/login" className="text-primary font-semibold">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
