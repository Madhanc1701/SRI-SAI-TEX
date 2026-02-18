import { usePurchases } from "@/hooks/use-purchases";
import { format } from "date-fns";
import { PackageSearch, Package, Calendar, Loader2 } from "lucide-react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";

export default function StockTracking() {
  const { data: purchases, isLoading } = usePurchases();

  return (
    <div className="container max-w-5xl mx-auto pb-20 md:pb-8 animate-in">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-foreground">Inventory Log</h1>
        <p className="text-muted-foreground">Track all raw material purchases</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : !purchases || purchases.length === 0 ? (
        <EmptyState 
          icon={PackageSearch} 
          title="No stock entries" 
          description="Purchase entries will appear here."
        />
      ) : (
        <div className="space-y-4">
          {purchases.map((purchase: any) => (
            <Card key={purchase.id} className="border-border/60 hover:border-primary/50 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2 bg-muted/10">
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <Package className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{purchase.supplierName || "Unknown Supplier"}</CardTitle>
                    <p className="text-xs text-muted-foreground font-mono">{purchase.purchaseRefNo}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center text-xs text-muted-foreground mb-1 justify-end">
                    <Calendar className="w-3 h-3 mr-1" />
                    {format(new Date(purchase.purchaseDate), 'MMM dd, yyyy')}
                  </div>
                  <p className="font-bold text-lg">₹{parseFloat(purchase.totalAmount).toLocaleString()}</p>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
