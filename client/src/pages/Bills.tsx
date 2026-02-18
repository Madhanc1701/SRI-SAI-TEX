import { useState } from "react";
import { Link } from "wouter";
import { useBills } from "@/hooks/use-bills";
import { format } from "date-fns";
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  ArrowRight,
  Loader2,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { cn } from "@/lib/utils";

export default function Bills() {
  const [search, setSearch] = useState("");
  const { data: bills, isLoading } = useBills({ 
    companyName: search, 
    billNo: search 
  });

  return (
    <div className="container max-w-5xl mx-auto pb-20 md:pb-8 animate-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Bills</h1>
          <p className="text-muted-foreground">Manage and track all generated invoices</p>
        </div>
        <Link href="/bills/new">
          <Button className="h-11 px-6 shadow-lg shadow-primary/20 rounded-xl hover:-translate-y-0.5 transition-all">
            <Plus className="w-5 h-5 mr-2" />
            Create New Bill
          </Button>
        </Link>
      </div>

      <div className="flex gap-4 mb-6 sticky top-20 md:top-4 z-10 bg-background/80 backdrop-blur-md p-2 rounded-2xl border border-border/50 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by Bill No or Company..." 
            className="pl-9 bg-muted/50 border-none focus-visible:ring-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" size="icon" className="shrink-0 border-border/50 bg-muted/50">
          <Filter className="w-4 h-4 text-muted-foreground" />
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !bills || bills.length === 0 ? (
        <EmptyState 
          icon={FileText} 
          title="No bills generated yet" 
          description="Start by creating your first bill for a customer."
          action={
            <Link href="/bills/new">
              <Button variant="outline" className="mt-4">Create Bill</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bills.map((bill: any) => (
            <Link key={bill.id} href={`/bills/${bill.id}`}>
              <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 border-border/60 hover:border-primary/50 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                  <FileText className="w-24 h-24 -mr-8 -mt-8 rotate-12" />
                </div>
                
                <div className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-primary/10 text-primary px-2.5 py-1 rounded-md text-xs font-bold tracking-wide">
                      {bill.billNo}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      {format(new Date(bill.billDate), 'dd MMM yyyy')}
                    </div>
                  </div>
                  
                  <h3 className="font-heading font-semibold text-lg mb-1 line-clamp-1">{bill.companyName}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Total Amount: <span className="text-foreground font-bold">₹{parseFloat(bill.totalAmount).toLocaleString()}</span>
                  </p>
                  
                  <div className="flex items-center text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
                    View Details <ArrowRight className="w-3 h-3 ml-1" />
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
