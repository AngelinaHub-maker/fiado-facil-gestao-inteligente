import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Wallet, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/")({ component: Splash });

function Splash() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to="/app" />;
  if (!loading && !user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero text-primary-foreground p-6">
      <div className="text-center animate-fade-up">
        <div className="mx-auto mb-6 h-24 w-24 rounded-3xl bg-white/15 backdrop-blur flex items-center justify-center shadow-glow animate-pulse-glow">
          <Wallet className="h-12 w-12" strokeWidth={2.2} />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Fiado Fácil</h1>
        <p className="mt-2 text-white/80 flex items-center justify-center gap-1.5 text-sm">
          <Sparkles className="h-4 w-4" /> Controle de fiados & PDV
        </p>
      </div>
    </div>
  );
}
