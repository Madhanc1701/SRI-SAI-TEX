import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreatePurchaseRequest, type PurchaseWithItems } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function usePurchases(filters?: { from?: string; to?: string; colour?: string }) {
  const cleanFilters = Object.fromEntries(
    Object.entries(filters || {}).filter(([_, v]) => v != null && v !== "")
  );
  const queryString = new URLSearchParams(cleanFilters as Record<string, string>).toString();

  return useQuery({
    queryKey: [api.purchases.list.path, queryString],
    queryFn: async () => {
      const url = `${api.purchases.list.path}?${queryString}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch purchases");
      return await res.json();
    },
  });
}

export function usePurchase(id: number) {
  return useQuery({
    queryKey: [api.purchases.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.purchases.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch purchase");
      return await res.json() as PurchaseWithItems;
    },
    enabled: !!id,
  });
}

export function useCreatePurchase() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreatePurchaseRequest) => {
      const res = await fetch(api.purchases.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create purchase");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.purchases.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.meta.frequentColours.path] });
      toast({ title: "Success", description: "Stock added successfully" });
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

export function useFrequentColours(limit = 5) {
  return useQuery({
    queryKey: [api.meta.frequentColours.path, limit],
    queryFn: async () => {
      const url = `${api.meta.frequentColours.path}?limit=${limit}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch frequent colours");
      return await res.json() as string[];
    },
  });
}
