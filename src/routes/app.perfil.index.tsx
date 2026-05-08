import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, LogOut, Moon, Sun, Store, User as UserIcon, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { initials } from "@/lib/format";

export const Route = createFileRoute("/app/perfil/")({ component: Perfil });

function Perfil() {
  const { user, signOut } = useAuth();
  const nav = useNavigate();
  const [fullName, setFullName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [notifs, setNotifs] = useState(true);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).single().then(({ data }) => {
      setFullName(data?.full_name || ""); setStoreName(data?.store_name || ""); setPhone(data?.phone || "");
    });
    setDark(document.documentElement.classList.contains("dark"));
  }, [user]);

  const toggleDark = (v: boolean) => {
    setDark(v);
    document.documentElement.classList.toggle("dark", v);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName, store_name: storeName, phone, updated_at: new Date().toISOString() }).eq("id", user.id);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Perfil atualizado");
  };

  const handleLogout = async () => {
    await signOut();
    nav({ to: "/login" });
  };

  return (
    <div className="animate-fade-up">
      <div className="bg-gradient-hero text-primary-foreground px-5 pt-10 pb-12 rounded-b-[2rem] shadow-elegant text-center">
        <div className="h-20 w-20 mx-auto rounded-3xl bg-white/15 backdrop-blur flex items-center justify-center text-3xl font-bold">
          {initials(fullName || user?.email || "?") || "?"}
        </div>
        <h1 className="text-xl font-bold mt-3">{fullName || "Sem nome"}</h1>
        <p className="text-white/80 text-sm">{user?.email}</p>
      </div>

      <form onSubmit={save} className="px-5 mt-5 space-y-3">
        <div className="bg-card rounded-2xl p-4 shadow-soft space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1"><UserIcon className="h-3 w-3" /> Seu nome</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11 rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1"><Store className="h-3 w-3" /> Estabelecimento</Label>
            <Input value={storeName} onChange={(e) => setStoreName(e.target.value)} className="h-11 rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Telefone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 rounded-xl" />
          </div>
          <Button type="submit" disabled={loading} className="w-full h-11 rounded-xl bg-gradient-primary text-primary-foreground">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar alterações"}
          </Button>
        </div>

        <div className="bg-card rounded-2xl shadow-soft divide-y divide-border">
          <Row icon={<Bell className="h-4 w-4" />} label="Notificações" right={<Switch checked={notifs} onCheckedChange={setNotifs} />} />
          <Row icon={dark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />} label="Modo escuro" right={<Switch checked={dark} onCheckedChange={toggleDark} />} />
        </div>

        <button type="button" onClick={handleLogout} className="w-full h-12 rounded-2xl bg-destructive/10 text-destructive font-semibold flex items-center justify-center gap-2">
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </form>
    </div>
  );
}

function Row({ icon, label, right }: { icon: React.ReactNode; label: string; right: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 p-4">
      <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">{icon}</div>
      <div className="flex-1 font-medium text-sm">{label}</div>
      {right}
    </div>
  );
}
