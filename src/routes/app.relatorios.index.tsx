import { createFileRoute } from "@tanstack/react-router";
import { useReports, useCustomers } from "@/lib/queries";
import { brl } from "@/lib/format";
import { PageHeader, StatCard } from "@/components/ui-bits";
import { TrendingUp, AlertCircle, Loader2 } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from "recharts";

export const Route = createFileRoute("/app/relatorios/")({ component: Relatorios });

function Relatorios() {
  const { data, isLoading } = useReports();
  const { data: customers } = useCustomers();
  const inadimplentes = (customers || []).filter((c) => c.debt > 0);
  const totalReceivedMonth = data?.monthly[data.monthly.length - 1]?.received || 0;

  return (
    <div className="animate-fade-up pb-6">
      <PageHeader title="Relatórios" subtitle="Acompanhe seu negócio" gradient />

      <div className="px-5 -mt-5 grid grid-cols-2 gap-3 relative z-10">
        <StatCard label="Recebido no mês" value={brl(totalReceivedMonth)} icon={<TrendingUp className="h-4 w-4" />} tone="success" />
        <StatCard label="Inadimplentes" value={inadimplentes.length} icon={<AlertCircle className="h-4 w-4" />} tone="danger" />
      </div>

      <div className="px-5 mt-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">Últimos 6 meses</h2>
        <div className="bg-card rounded-2xl p-4 shadow-soft">
          {isLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data?.monthly} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(0.92 0.01 150)" />
                <XAxis dataKey="month" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v: any) => brl(Number(v))} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                <Bar dataKey="fiado" name="Fiado" fill="oklch(0.78 0.15 70)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="received" name="Recebido" fill="oklch(0.55 0.16 152)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="px-5 mt-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">Evolução das vendas fiadas</h2>
        <div className="bg-card rounded-2xl p-4 shadow-soft">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={data?.monthly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(0.92 0.01 150)" />
              <XAxis dataKey="month" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: any) => brl(Number(v))} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
              <Line type="monotone" dataKey="fiado" stroke="oklch(0.55 0.16 152)" strokeWidth={3} dot={{ r: 4, fill: "oklch(0.55 0.16 152)" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
