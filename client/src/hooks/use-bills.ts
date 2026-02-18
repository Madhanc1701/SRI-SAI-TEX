import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateBillRequest, type BillWithItems } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useBills(filters?: { from?: string; to?: string; billNo?: string; companyName?: string }) {
  // Clean filters to remove undefined/empty strings
  const cleanFilters = Object.fromEntries(
    Object.entries(filters || {}).filter(([_, v]) => v != null && v !== "")
  );
  
  const queryString = new URLSearchParams(cleanFilters as Record<string, string>).toString();
  const queryKey = [api.bills.list.path, queryString];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const url = `${api.bills.list.path}?${queryString}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch bills");
      return await res.json();
    },
  });
}

export function useBill(id: number) {
  return useQuery({
    queryKey: [api.bills.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.bills.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch bill");
      return await res.json() as BillWithItems;
    },
    enabled: !!id,
  });
}

export function useCreateBill() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateBillRequest) => {
      const res = await fetch(api.bills.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create bill");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bills.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.sales.list.path] });
      toast({ title: "Success", description: "Bill created successfully" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Error", 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });
}

export function useSales(filters?: { 
  from?: string; 
  to?: string; 
  billNo?: string; 
  companyName?: string;
  colour?: string;
  illai?: string;
}) {
  const cleanFilters = Object.fromEntries(
    Object.entries(filters || {}).filter(([_, v]) => v != null && v !== "")
  );
  const queryString = new URLSearchParams(cleanFilters as Record<string, string>).toString();

  return useQuery({
    queryKey: [api.sales.list.path, queryString],
    queryFn: async () => {
      const url = `${api.sales.list.path}?${queryString}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch sales");
      return await res.json() as BillWithItems[];
    },
  });
}
