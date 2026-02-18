import { useState } from "react";
import { useSales } from "@/hooks/use-bills";
import { format } from "date-fns";
import { 
  TrendingUp, 
  Search, 
  Filter, 
  Calendar,
  IndianRupee,
  Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SummaryCard } from "@/components/SummaryCard";
import { EmptyState } from "@/components/EmptyState";
import { Loader2 } from "lucide-react";

export default function Sales() {
  const [filters, setFilters] = useState({
    companyName: "",
    from: "",
    to: "",
  });

  const { data: sales, isLoading } = useSales(filters);

  // Calculate stats
  const totalSales = sales?.reduce((sum, bill) => sum + parseFloat(bill.totalAmount), 0) || 0;
  const totalBills = sales?.length || 0;
  const averageBill = totalBills > 0 ? totalSales / totalBills : 0;

  return (
    <div className="container max-w-6xl mx-auto pb-20 md:pb-8 animate-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Sales Tracking</h1>
          <p className="text-muted-foreground">Monitor your revenue and sales performance</p>
        </div>
        <div className="flex gap-2">
          <Input 
            type="date" 
            className="w-auto bg-card"
            value={filters.from}
            onChange={(e) => setFilters(prev => ({ ...prev, from: e.target.value }))}
          />
          <span className="self-center text-muted-foreground">-</span>
          <Input 
            type="date" 
            className="w-auto bg-card"
            value={filters.to}
            onChange={(e) => setFilters(prev => ({ ...prev, to: e.target.value }))}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <SummaryCard 
          title="Total Revenue" 
          value={`₹${totalSales.toLocaleString()}`} 
          icon={IndianRupee}
          trend="+12% vs last month"
          className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20"
        />
        <SummaryCard 
          title="Total Invoices" 
          value={totalBills} 
          icon={Layers}
        />
        <SummaryCard 
          title="Average Deal Size" 
          value={`₹${Math.round(averageBill).toLocaleString()}`} 
          icon={TrendingUp}
        />
      </div>

      <Card className="border-border/60 shadow-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-medium">Recent Transactions</CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Filter by company..." 
              className="pl-8 h-9"
              value={filters.companyName}
              onChange={(e) => setFilters(prev => ({ ...prev, companyName: e.target.value }))}
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : !sales || sales.length === 0 ? (
            <EmptyState 
              icon={TrendingUp} 
              title="No sales found" 
              description="Adjust your filters or generate new bills to see sales data."
            />
          ) : (
            <div className="rounded-md border border-border/50 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground font-medium">
                  <tr>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Bill No</th>
                    <th className="px-4 py-3 text-left">Company</th>
                    <th className="px-4 py-3 text-right">Items</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {sales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          {format(new Date(sale.billDate), 'MMM dd, yyyy')}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{sale.billNo}</td>
                      <td className="px-4 py-3 font-medium">{sale.companyName}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">{sale.items?.length || 0}</td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">₹{parseFloat(sale.totalAmount).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
