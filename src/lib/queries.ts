import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Customer = {
  id: string; user_id: string; name: string; phone: string | null; avatar_url: string | null; notes: string | null; created_at: string;
};
export type Product = {
  id: string; user_id: string; name: string; price: number; stock: number; category: string | null; emoji: string | null;
};
export type Sale = {
  id: string; user_id: string; customer_id: string | null; total: number;
  payment_method: "cash" | "card" | "pix" | "fiado";
  status: "paid" | "pending" | "partial"; notes: string | null; created_at: string;
};
export type Payment = {
  id: string; user_id: string; customer_id: string; sale_id: string | null; amount: number;
  method: "cash" | "card" | "pix" | "fiado"; created_at: string;
};

export type CustomerWithDebt = Customer & { debt: number; lastSale: string | null };

export function useCustomers() {
  return useQuery({
    queryKey: ["customers-debt"],
    queryFn: async (): Promise<CustomerWithDebt[]> => {
      const { data: customers, error } = await supabase
        .from("customers").select("*").order("name");
      if (error) throw error;

      const { data: sales } = await supabase
        .from("sales").select("*").eq("payment_method", "fiado").neq("status", "paid");
      const { data: payments } = await supabase.from("payments").select("*");

      return (customers || []).map((c: any) => {
        const csales = (sales || []).filter((s: any) => s.customer_id === c.id);
        const cpays = (payments || []).filter((p: any) => p.customer_id === c.id);
        const totalSales = csales.reduce((a: number, s: any) => a + Number(s.total), 0);
        const totalPaid = cpays.reduce((a: number, p: any) => a + Number(p.amount), 0);
        const lastSale = csales.length ? csales.sort((a: any, b: any) => b.created_at.localeCompare(a.created_at))[0].created_at : null;
        return { ...c, debt: Math.max(0, totalSales - totalPaid), lastSale };
      });
    },
  });
}

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const { data: sales } = await supabase.from("sales").select("*").order("created_at", { ascending: false });
      const { data: payments } = await supabase.from("payments").select("*").order("created_at", { ascending: false });
      const { data: customers } = await supabase.from("customers").select("id");

      const fiadoSales = (sales || []).filter((s: any) => s.payment_method === "fiado");
      const totalFiado = fiadoSales.reduce((a: number, s: any) => a + Number(s.total), 0);
      const totalPaid = (payments || []).reduce((a: number, p: any) => a + Number(p.amount), 0);
      const toReceive = Math.max(0, totalFiado - totalPaid);

      const today = new Date(); today.setHours(0,0,0,0);
      const receivedToday = (payments || [])
        .filter((p: any) => new Date(p.created_at) >= today)
        .reduce((a: number, p: any) => a + Number(p.amount), 0);

      const debtorIds = new Set<string>();
      // approximate count: customers with fiado sales not fully paid
      const totalsByCustomer: Record<string, number> = {};
      fiadoSales.forEach((s: any) => { if (s.customer_id) totalsByCustomer[s.customer_id] = (totalsByCustomer[s.customer_id] || 0) + Number(s.total); });
      (payments || []).forEach((p: any) => { totalsByCustomer[p.customer_id] = (totalsByCustomer[p.customer_id] || 0) - Number(p.amount); });
      Object.entries(totalsByCustomer).forEach(([id, v]) => { if (v > 0) debtorIds.add(id); });

      const recent = [
        ...(sales || []).slice(0, 10).map((s: any) => ({ kind: "sale" as const, ...s })),
        ...(payments || []).slice(0, 10).map((p: any) => ({ kind: "payment" as const, ...p })),
      ].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 8);

      return { toReceive, debtorsCount: debtorIds.size, receivedToday, totalCustomers: customers?.length || 0, recent };
    },
  });
}

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async (): Promise<Product[]> => {
      const { data, error } = await supabase.from("products").select("*").order("name");
      if (error) throw error;
      return (data || []) as any;
    },
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ["customer", id],
    queryFn: async () => {
      const { data: customer } = await supabase.from("customers").select("*").eq("id", id).single();
      const { data: sales } = await supabase.from("sales").select("*").eq("customer_id", id).order("created_at", { ascending: false });
      const { data: payments } = await supabase.from("payments").select("*").eq("customer_id", id).order("created_at", { ascending: false });
      const totalFiado = (sales || []).filter((s: any) => s.payment_method === "fiado").reduce((a: number, s: any) => a + Number(s.total), 0);
      const totalPaid = (payments || []).reduce((a: number, p: any) => a + Number(p.amount), 0);
      const debt = Math.max(0, totalFiado - totalPaid);
      return { customer, sales: sales || [], payments: payments || [], debt, lastPayment: payments?.[0] || null };
    },
  });
}

export function useReports() {
  return useQuery({
    queryKey: ["reports"],
    queryFn: async () => {
      const { data: sales } = await supabase.from("sales").select("*");
      const { data: payments } = await supabase.from("payments").select("*");
      const monthly: Record<string, { fiado: number; received: number }> = {};
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
        monthly[key] = { fiado: 0, received: 0 };
      }
      (sales || []).forEach((s: any) => {
        const d = new Date(s.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
        if (monthly[key] && s.payment_method === "fiado") monthly[key].fiado += Number(s.total);
      });
      (payments || []).forEach((p: any) => {
        const d = new Date(p.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
        if (monthly[key]) monthly[key].received += Number(p.amount);
      });
      return {
        monthly: Object.entries(monthly).map(([k, v]) => {
          const [y, m] = k.split("-");
          const label = new Date(Number(y), Number(m)-1, 1).toLocaleString("pt-BR", { month: "short" });
          return { month: label.replace(".",""), ...v };
        }),
      };
    },
  });
}
